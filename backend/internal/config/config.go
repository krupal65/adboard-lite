package config

import (
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	Env             string
	Port            string
	LogLevel        string
	DatabaseURL     string
	RedisURL        string
	JWTSecret       string
	JWTTTL          time.Duration
	CacheTTL        time.Duration
	PollInterval    time.Duration
	CORSOrigins     []string
	SeedAdminEmail  string
	SeedAdminPass   string
}

func Load() *Config {
	return &Config{
		Env:            env("APP_ENV", "development"),
		Port:           env("PORT", "8080"),
		LogLevel:       env("LOG_LEVEL", "info"),
		DatabaseURL:    env("DATABASE_URL", "postgres://adboard:adboard@localhost:5432/adboard?sslmode=disable"),
		RedisURL:       env("REDIS_URL", ""),
		JWTSecret:      env("JWT_SECRET", "dev-secret-change-me"),
		JWTTTL:         time.Duration(envInt("JWT_TTL_MINUTES", 240)) * time.Minute,
		CacheTTL:       time.Duration(envInt("CACHE_TTL_SECONDS", 900)) * time.Second,
		PollInterval:   time.Duration(envInt("POLL_INTERVAL_SECONDS", 30)) * time.Second,
		CORSOrigins:    splitCSV(env("CORS_ALLOWED_ORIGINS", "*")),
		SeedAdminEmail: env("SEED_ADMIN_EMAIL", "admin@adboard.local"),
		SeedAdminPass:  env("SEED_ADMIN_PASSWORD", "admin123"),
	}
}

func env(k, d string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return d
}

func envInt(k string, d int) int {
	if v := os.Getenv(k); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			return n
		}
	}
	return d
}

func splitCSV(s string) []string {
	parts := strings.Split(s, ",")
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		if t := strings.TrimSpace(p); t != "" {
			out = append(out, t)
		}
	}
	if len(out) == 0 {
		return []string{"*"}
	}
	return out
}
