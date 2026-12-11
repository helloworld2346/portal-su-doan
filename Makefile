.PHONY: help fe-install fe-dev fe-build fe-preview check-chrome78 fe-verify clean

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

clean: ## Xóa thư mục build tạm của Frontend
	rm -rf frontend/dist
