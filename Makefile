.PHONY: help fe-install fe-dev fe-build fe-preview check-chrome78 fe-verify db-up db-down be-tidy be-run be-build be-test clean

SHELL := /usr/bin/env bash

help: ## Hiển thị danh sách các lệnh hỗ trợ
	@echo "Portal Sư đoàn 5 — Danh sách lệnh Makefile:"
	@echo ""
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'

fe-install: ## Cài đặt dependencies cho Frontend
	cd frontend && npm install

fe-dev: ## Chạy Frontend dev server (http://localhost:5173)
	cd frontend && npm run dev

fe-build: ## Build production bundle cho Frontend (target Chrome 78)
	cd frontend && npm run build

fe-preview: ## Xem trước bản build production của Frontend
	cd frontend && npm run preview

check-chrome78: ## Kiểm tra tự động luật tương thích Chrome 78+
	bash scripts/check-chrome78.sh

fe-verify: check-chrome78 fe-build ## Chạy kiểm tra Chrome 78 và build Frontend

db-up: ## Khởi động PostgreSQL 16 cục bộ bằng Docker Compose
	docker compose up -d postgres

db-down: ## Dừng PostgreSQL 16 cục bộ
	docker compose down

be-tidy: ## Đồng bộ dependencies Go (go mod tidy)
	cd backend && go mod tidy

be-run: ## Chạy Go Backend server (http://localhost:8080)
	cd backend && go run ./cmd/server

be-build: ## Kiểm tra biên dịch toàn bộ Go Backend
	cd backend && go build ./...

be-test: ## Chạy unit tests Go Backend
	cd backend && go test ./...

clean: ## Xóa thư mục build tạm của Frontend
	rm -rf frontend/dist

release-windows: check-chrome78
	cd frontend && npx tsc --noEmit && npx vite build
	rm -rf backend/web/dist && mkdir -p backend/web/dist && cp -R frontend/dist/. backend/web/dist/
	mkdir -p release
	cd backend && CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -ldflags="-s -w" -o ../release/PortalSuDoan.exe ./cmd/server
	cp deployment/windows/PortalSuDoanService.xml release/
	cp deployment/windows/.env.production.example release/
	cp deployment/windows/README-DEPLOY-WINDOWS.md release/
	@echo "Windows release ready in ./release/PortalSuDoan.exe"
