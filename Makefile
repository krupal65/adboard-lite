.PHONY: run build tidy test

run:
	go run .

build:
	go build -o bin/app .

tidy:
	go mod tidy

test:
	go test ./...
