package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/go-chi/chi/v5"
	chimw "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/joho/godotenv"
	"github.com/prometheus/client_golang/prometheus/promhttp"

	"github.com/yourusername/adboard-lite/backend/internal/auth"
	"github.com/yourusername/adboard-lite/backend/internal/cache"
	"github.com/yourusername/adboard-lite/backend/internal/config"
	"github.com/yourusername/adboard-lite/backend/internal/db"
	"github.com/yourusername/adboard-lite/backend/internal/handlers"
	"github.com/yourusername/adboard-lite/backend/internal/logger"
	mw "github.com/yourusername/adboard-lite/backend/internal/middleware"
	"github.com/yourusername/adboard-lite/backend/internal/provider"
	"github.com/yourusername/adboard-lite/backend/internal/repo"
	"github.com/yourusername/adboard-lite/backend/internal/worker"
	"github.com/yourusername/adboard-lite/backend/internal/ws"
)

func main() {
	_ = godotenv.Load()
	cfg := config.Load()
	log := logger.New(cfg.LogLevel)
	slog.SetDefault(log)

	database, err := db.Connect(cfg.DatabaseURL)
	if err != nil {
		log.Error("db connect failed", "err", err)
		os.Exit(1)
	}
	defer database.Close()

	if err := db.Migrate(database, "migrations"); err != nil {
		log.Error("migrate failed", "err", err)
		os.Exit(1)
	}

	userRepo := repo.NewUserRepo(database)
	campRepo := repo.NewCampaignRepo(database)
	metricRepo := repo.NewMetricRepo(database)

	if err := db.Seed(context.Background(), userRepo, cfg); err != nil {
		log.Warn("seed failed", "err", err)
	}
	if err := db.SeedCampaigns(context.Background(), campRepo); err != nil {
		log.Warn("seed campaigns failed", "err", err)
	}

	cacheLayer := cache.New(cfg.RedisURL, cfg.CacheTTL, log)
	jwtSvc := auth.NewJWT(cfg.JWTSecret, cfg.JWTTTL)
	hub := ws.NewHub(log)
	go hub.Run()

	prov := provider.NewMock()
	poller := worker.NewPoller(campRepo, metricRepo, prov, hub, cacheLayer, cfg.PollInterval, log)
	go poller.Start(context.Background())

	authH := handlers.NewAuth(userRepo, jwtSvc, log)
	campH := handlers.NewCampaign(campRepo, metricRepo, cacheLayer, log)
	wsH := handlers.NewWS(hub, jwtSvc, log)

	r := chi.NewRouter()
	r.Use(chimw.RequestID)
	r.Use(mw.RequestLogger(log))
	r.Use(chimw.Recoverer)
	r.Use(mw.PrometheusMiddleware)
	r.Use(mw.RateLimiter(100, time.Minute))
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   cfg.CORSOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type"},
		ExposedHeaders:   []string{"X-New-Token"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	r.Get("/health", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"status":"ok"}`))
	})
	r.Handle("/metrics", promhttp.Handler())

	r.Route("/api/auth", func(r chi.Router) {
		r.Post("/register", authH.Register)
		r.Post("/login", authH.Login)
		r.Group(func(r chi.Router) {
			r.Use(auth.Required(jwtSvc))
			r.Get("/me", authH.Me)
		})
	})

	r.Route("/api/campaigns", func(r chi.Router) {
		r.Use(auth.Required(jwtSvc))
		r.Get("/", campH.List)
		r.Get("/{id}", campH.Get)
		r.Get("/{id}/metrics", campH.Metrics)
		r.Group(func(r chi.Router) {
			r.Use(auth.RequireRole("admin"))
			r.Post("/", campH.Create)
			r.Put("/{id}", campH.Update)
			r.Delete("/{id}", campH.Delete)
		})
	})

	r.Get("/ws", wsH.Connect)

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           r,
		ReadHeaderTimeout: 10 * time.Second,
	}

	go func() {
		log.Info("server listening", "port", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Error("server error", "err", err)
			os.Exit(1)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop
	log.Info("shutting down")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_ = srv.Shutdown(ctx)
}
