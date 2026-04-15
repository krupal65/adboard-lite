# AdBoard-Lite

Real-time ad campaign analytics platform — **Go backend + React frontend**, production-grade patterns in a portfolio-sized scope.

A lite, open-source demonstration of a live enterprise AdTech project: multi-layer caching, WebSocket live updates, JWT/RBAC auth, pluggable ad-provider interface (mocked Google/Facebook Ads for demo), Prometheus metrics, and containerized one-command deployment.

![Dashboard](./docs/screenshot.png)

---

## Features

### Backend (Go 1.24)
- **REST API** — Chi router, structured logging (`slog`), graceful shutdown
- **JWT auth + RBAC** — sliding-window tokens, `admin`/`user` roles
- **Multi-layer cache** — Redis L2 with in-memory L1 fallback (auto-degrades if Redis is down)
- **WebSocket hub** — Gorilla WebSocket, 30s ping/pong keepalive, per-user fan-out
- **Pluggable Ads Provider** — interface-driven; swap mock ↔ real Google/FB Ads with a single wire change
- **Background poller** — ingests campaign metrics every 30s, broadcasts over WebSocket
- **PostgreSQL** — `sqlx`, auto-migrations, connection pooling
- **Prometheus `/metrics`** — request duration, cache hit rate, WS connections
- **Rate limiting** — token-bucket per-IP middleware

### Frontend (React 18 + TypeScript)
- **Vite + Tailwind CSS** — fast DX, modern styling
- **React Router** protected routes + auth context
- **Live dashboard** — real-time charts (Chart.js) driven by WebSocket
- **Campaign CRUD** — list, detail, create, update, delete
- **Auto token refresh** via `X-New-Token` response header

### DevOps
- **Docker Compose** — one command brings up `postgres + redis + backend + frontend`
- **Multi-stage Dockerfiles** — small production images
- **GitHub Actions CI** — lint, test, build on every push
- **Makefile** — common dev tasks

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/yourusername/adboard-lite.git
cd adboard-lite

# 2. Copy env
cp .env.example .env

# 3. Run everything
docker compose up --build

# 4. Open
#    Frontend → http://localhost:5173
#    Backend  → http://localhost:8080
#    Metrics  → http://localhost:8080/metrics

# Default seeded admin:
#    email:    admin@adboard.local
#    password: admin123
```

## Local dev (without Docker)

```bash
# Backend
cd backend
cp ../.env.example .env
go mod tidy
go run ./cmd/server

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

---

## Architecture

```
                                ┌──────────────┐
                                │  React (Vite)│
                                │  Dashboard   │
                                └──────┬───────┘
                                       │ REST + WebSocket
                                       ▼
    ┌──────────────┐           ┌──────────────┐            ┌──────────────┐
    │ Mock Provider│───ingest──│  Go Backend  │──cache────▶│    Redis     │
    │ (Google/FB)  │   30s     │  (chi + ws)  │            │   (L2 TTL)   │
    └──────────────┘           └──────┬───────┘            └──────────────┘
                                      │
                                      ▼
                               ┌──────────────┐
                               │  PostgreSQL  │
                               └──────────────┘
```

### Pluggable Ads Provider
`internal/provider/provider.go` defines the `Provider` interface. The default `MockProvider` generates realistic campaign metrics. Swap for a real implementation without touching handlers, cache, or WebSocket code.

```go
type Provider interface {
    FetchCampaigns(ctx context.Context, accountID string) ([]Campaign, error)
    FetchMetrics(ctx context.Context, campaignID string, window Window) (Metrics, error)
}
```

---

## API Reference

| Method | Path                       | Auth       | Description                   |
| ------ | -------------------------- | ---------- | ----------------------------- |
| POST   | `/api/auth/register`       | —          | Register user                 |
| POST   | `/api/auth/login`          | —          | Login, returns JWT            |
| GET    | `/api/auth/me`             | user       | Current user                  |
| GET    | `/api/campaigns`           | user       | List campaigns (cached)       |
| POST   | `/api/campaigns`           | admin      | Create campaign               |
| GET    | `/api/campaigns/{id}`      | user       | Get campaign                  |
| PUT    | `/api/campaigns/{id}`      | admin      | Update campaign               |
| DELETE | `/api/campaigns/{id}`      | admin      | Delete campaign               |
| GET    | `/api/campaigns/{id}/metrics` | user    | Metrics (2/7/30-day windows)  |
| GET    | `/ws`                      | user (jwt) | Real-time metrics feed        |
| GET    | `/health`                  | —          | Health probe                  |
| GET    | `/metrics`                 | —          | Prometheus metrics            |

---

## Tech Stack

**Backend:** Go 1.24, Chi, sqlx, PostgreSQL, Redis, Gorilla WebSocket, JWT (golang-jwt/v5), Prometheus, slog
**Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Chart.js, Axios
**Infra:** Docker, Docker Compose, GitHub Actions

## License

MIT © 2026
