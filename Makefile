.PHONY: up down logs backend frontend tidy test lint build clean

up:
	docker compose up --build

down:
	docker compose down -v

logs:
	docker compose logs -f --tail=100

backend:
	cd backend && go run ./cmd/server

frontend:
	cd frontend && npm run dev

tidy:
	cd backend && go mod tidy

test:
	cd backend && go test ./...

lint:
	cd backend && go vet ./...

build:
	cd backend && go build -o bin/server ./cmd/server
	cd frontend && npm run build

clean:
	rm -rf backend/bin frontend/dist
