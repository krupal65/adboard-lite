# Go CRUD API

A simple, production-ready CRUD REST API built with Go, Chi router, and PostgreSQL.

## Features

- RESTful CRUD endpoints for `users`
- PostgreSQL persistence with auto-migration
- Env-based configuration via `.env`
- Structured routing with `chi`, request logging & panic recovery
- Clean package layout (`internal/db`, `internal/handlers`, `internal/models`)

## Project Structure

```
.
├── main.go
├── go.mod
├── .env.example
├── Makefile
└── internal/
    ├── db/       # connection + migrations
    ├── handlers/ # HTTP handlers
    └── models/   # data models
```

## Getting Started

### 1. Prerequisites
- Go 1.24+
- PostgreSQL 13+

### 2. Setup

```bash
cp .env.example .env
# edit .env with your DB credentials
go mod tidy
```

### 3. Run

```bash
make run
# or
go run .
```

Server starts on `http://localhost:8080`.

## Environment Variables

| Variable       | Description                  | Default  |
| -------------- | ---------------------------- | -------- |
| `PORT`         | HTTP port                    | `8080`   |
| `DATABASE_URL` | PostgreSQL connection string | required |

## API Endpoints

| Method | Path             | Description      |
| ------ | ---------------- | ---------------- |
| GET    | `/health`        | Health check     |
| GET    | `/api/users`     | List all users   |
| POST   | `/api/users`     | Create a user    |
| GET    | `/api/users/{id}`| Get a user by id |
| PUT    | `/api/users/{id}`| Update a user    |
| DELETE | `/api/users/{id}`| Delete a user    |

### Example Requests

```bash
# Create
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com"}'

# List
curl http://localhost:8080/api/users

# Get
curl http://localhost:8080/api/users/1

# Update
curl -X PUT http://localhost:8080/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Smith","email":"jane.smith@example.com"}'

# Delete
curl -X DELETE http://localhost:8080/api/users/1
```

## Build

```bash
make build
./bin/app
```

## License

MIT
