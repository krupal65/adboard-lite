package middleware

import (
	"encoding/json"
	"net"
	"net/http"
	"sync"
	"time"
)

type bucket struct {
	tokens int
	last   time.Time
}

// RateLimiter returns a per-IP token-bucket limiter.
func RateLimiter(perWindow int, window time.Duration) func(http.Handler) http.Handler {
	var mu sync.Mutex
	buckets := make(map[string]*bucket)
	refill := window / time.Duration(perWindow)
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ip, _, err := net.SplitHostPort(r.RemoteAddr)
			if err != nil {
				ip = r.RemoteAddr
			}
			mu.Lock()
			b, ok := buckets[ip]
			if !ok {
				b = &bucket{tokens: perWindow, last: time.Now()}
				buckets[ip] = b
			}
			elapsed := time.Since(b.last)
			add := int(elapsed / refill)
			if add > 0 {
				b.tokens += add
				if b.tokens > perWindow {
					b.tokens = perWindow
				}
				b.last = time.Now()
			}
			if b.tokens <= 0 {
				mu.Unlock()
				w.Header().Set("Content-Type", "application/json")
				w.WriteHeader(http.StatusTooManyRequests)
				_ = json.NewEncoder(w).Encode(map[string]string{"error": "rate limited"})
				return
			}
			b.tokens--
			mu.Unlock()
			next.ServeHTTP(w, r)
		})
	}
}
