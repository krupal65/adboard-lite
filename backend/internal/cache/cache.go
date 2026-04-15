package cache

import (
	"context"
	"log/slog"
	"sync"
	"time"

	"github.com/redis/go-redis/v9"
)

// Cache is a 2-layer cache: L1 in-memory (per instance), L2 Redis (shared).
// If Redis is unreachable, it transparently degrades to L1-only mode.
type Cache struct {
	ttl     time.Duration
	mu      sync.RWMutex
	mem     map[string]entry
	rdb     *redis.Client
	log     *slog.Logger
	redisOK bool
}

type entry struct {
	val []byte
	exp time.Time
}

func New(redisURL string, ttl time.Duration, log *slog.Logger) *Cache {
	c := &Cache{ttl: ttl, mem: make(map[string]entry), log: log}
	if redisURL == "" {
		log.Info("cache: redis disabled, using in-memory only")
		return c
	}
	opt, err := redis.ParseURL(redisURL)
	if err != nil {
		log.Warn("cache: bad redis url, falling back to memory", "err", err)
		return c
	}
	rdb := redis.NewClient(opt)
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	if err := rdb.Ping(ctx).Err(); err != nil {
		log.Warn("cache: redis unreachable, falling back to memory", "err", err)
		return c
	}
	c.rdb = rdb
	c.redisOK = true
	go c.gc()
	log.Info("cache: redis connected")
	return c
}

func (c *Cache) Get(ctx context.Context, key string) ([]byte, bool) {
	c.mu.RLock()
	if e, ok := c.mem[key]; ok && time.Now().Before(e.exp) {
		c.mu.RUnlock()
		return e.val, true
	}
	c.mu.RUnlock()
	if c.redisOK {
		b, err := c.rdb.Get(ctx, key).Bytes()
		if err == nil {
			c.setMem(key, b)
			return b, true
		}
	}
	return nil, false
}

func (c *Cache) Set(ctx context.Context, key string, val []byte) {
	c.setMem(key, val)
	if c.redisOK {
		_ = c.rdb.Set(ctx, key, val, c.ttl).Err()
	}
}

func (c *Cache) Invalidate(ctx context.Context, keys ...string) {
	c.mu.Lock()
	for _, k := range keys {
		delete(c.mem, k)
	}
	c.mu.Unlock()
	if c.redisOK && len(keys) > 0 {
		_ = c.rdb.Del(ctx, keys...).Err()
	}
}

func (c *Cache) setMem(key string, val []byte) {
	c.mu.Lock()
	c.mem[key] = entry{val: val, exp: time.Now().Add(c.ttl)}
	c.mu.Unlock()
}

func (c *Cache) gc() {
	t := time.NewTicker(c.ttl)
	defer t.Stop()
	for range t.C {
		now := time.Now()
		c.mu.Lock()
		for k, e := range c.mem {
			if now.After(e.exp) {
				delete(c.mem, k)
			}
		}
		c.mu.Unlock()
	}
}
