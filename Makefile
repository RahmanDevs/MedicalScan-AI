SHELL := /usr/bin/env bash
.DEFAULT_GOAL := help

BACKEND_DIR := backend
FRONTEND_DIR := frontend

PYTHON := $(BACKEND_DIR)/.venv/bin/python
UVICORN := $(BACKEND_DIR)/.venv/bin/uvicorn
PYTEST := $(BACKEND_DIR)/.venv/bin/pytest

BACKEND_HOST ?= 127.0.0.1
BACKEND_PORT ?= 8000
FRONTEND_HOST ?= 127.0.0.1
FRONTEND_PORT ?= 5173

.PHONY: help install install-backend install-frontend dev backend frontend build prod test db-init

help:
	@echo "MedScan AI — Perintah Otomatisasi (Makefile)"
	@echo ""
	@echo "  make dev             Jalankan FastAPI backend & React frontend secara asynchronous"
	@echo "  make prod            Build React lalu sajikan fullstack lewat FastAPI (port $(BACKEND_PORT))"
	@echo "  make backend         Jalankan hanya server FastAPI (port $(BACKEND_PORT))"
	@echo "  make frontend        Jalankan hanya server Vite React (port $(FRONTEND_PORT))"
	@echo "  make build           Build bundle produksi React di $(FRONTEND_DIR)/dist"
	@echo "  make install         Siapkan virtualenv Python backend & npm dependencies frontend"
	@echo "  make test            Jalankan pytest backend & ESLint frontend"
	@echo "  make db-init         Inisialisasi database SQLite3 dari schema.sql"
	@echo ""
	@echo "Kustomisasi port: make dev BACKEND_PORT=8001 FRONTEND_PORT=5174"

install: install-backend install-frontend

install-backend:
	@if [ ! -x "$(PYTHON)" ]; then \
		if command -v uv >/dev/null 2>&1; then \
			(cd $(BACKEND_DIR) && uv venv .venv); \
		else \
			python3 -m venv $(BACKEND_DIR)/.venv; \
		fi; \
	fi
	@if command -v uv >/dev/null 2>&1; then \
		(cd $(BACKEND_DIR) && uv pip install --python .venv/bin/python fastapi "uvicorn[standard]" pydantic-settings python-multipart pytest httpx); \
	else \
		$(BACKEND_DIR)/.venv/bin/pip install fastapi "uvicorn[standard]" pydantic-settings python-multipart pytest httpx; \
	fi

install-frontend:
	cd $(FRONTEND_DIR) && npm install

dev:
	@if [ ! -x "$(UVICORN)" ]; then \
		echo "Error: $(UVICORN) belum tersedia. Jalankan 'make install' terlebih dahulu."; \
		exit 1; \
	fi
	@if [ ! -d "$(FRONTEND_DIR)/node_modules" ]; then \
		echo "Error: $(FRONTEND_DIR)/node_modules belum tersedia. Jalankan 'make install' terlebih dahulu."; \
		exit 1; \
	fi
	@echo "Memulai MedScan AI Development Stack:"
	@echo "  [Backend]  API Status : http://$(BACKEND_HOST):$(BACKEND_PORT)/"
	@echo "  [Backend]  Swagger    : http://$(BACKEND_HOST):$(BACKEND_PORT)/docs"
	@echo "  [Backend]  Health     : http://$(BACKEND_HOST):$(BACKEND_PORT)/api/health"
	@echo "  [Frontend] React App  : http://$(FRONTEND_HOST):$(FRONTEND_PORT)/"
	@echo "Tekan Ctrl+C untuk menghentikan kedua server."
	@set -e; \
	BACKEND_PID=""; \
	FRONTEND_PID=""; \
	kill_tree() { \
		local p=$$1; \
		local children=$$(pgrep -P "$$p" 2>/dev/null || true); \
		for c in $$children; do \
			kill_tree "$$c"; \
		done; \
		kill "$$p" 2>/dev/null || true; \
	}; \
	cleanup() { \
		trap - INT TERM EXIT; \
		echo ""; \
		echo "Menghentikan server FastAPI dan React Vite..."; \
		for pid in $$FRONTEND_PID $$BACKEND_PID; do \
			if [ -n "$$pid" ]; then \
				kill_tree "$$pid"; \
			fi; \
		done; \
		wait $$BACKEND_PID $$FRONTEND_PID 2>/dev/null || true; \
	}; \
	trap cleanup INT TERM EXIT; \
	(cd $(BACKEND_DIR) && SERVE_FRONTEND_DIST=false exec .venv/bin/uvicorn app.main:app --reload --host $(BACKEND_HOST) --port $(BACKEND_PORT)) > >(sed -u 's/^/[backend]  /') 2>&1 & \
	BACKEND_PID=$$!; \
	(cd $(FRONTEND_DIR) && VITE_API_PROXY_TARGET="http://$(BACKEND_HOST):$(BACKEND_PORT)" exec ./node_modules/.bin/vite --host $(FRONTEND_HOST) --port $(FRONTEND_PORT)) > >(sed -u 's/^/[frontend] /') 2>&1 & \
	FRONTEND_PID=$$!; \
	wait -n $$BACKEND_PID $$FRONTEND_PID 2>/dev/null || wait $$BACKEND_PID $$FRONTEND_PID

backend:
	cd $(BACKEND_DIR) && SERVE_FRONTEND_DIST=false .venv/bin/uvicorn app.main:app --reload --host $(BACKEND_HOST) --port $(BACKEND_PORT)

frontend:
	cd $(FRONTEND_DIR) && VITE_API_PROXY_TARGET="http://$(BACKEND_HOST):$(BACKEND_PORT)" npm run dev -- --host $(FRONTEND_HOST) --port $(FRONTEND_PORT)

build:
	cd $(FRONTEND_DIR) && npm run build

prod: build
	cd $(BACKEND_DIR) && SERVE_FRONTEND_DIST=true .venv/bin/uvicorn app.main:app --host $(BACKEND_HOST) --port $(BACKEND_PORT)

test:
	cd $(BACKEND_DIR) && .venv/bin/pytest -v
	cd $(FRONTEND_DIR) && npm run lint

db-init:
	cd $(BACKEND_DIR) && .venv/bin/python -m app.infrastructure.db.init_db
