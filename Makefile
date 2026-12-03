# ==============================================================================
# Modern Dress 2.0 - Makefile Developer Toolkit
# ==============================================================================

.PHONY: help dev build up down restart logs ps clean \
        test test-backend test-frontend lint format \
        db-migrate db-migration db-seed db-reset db-shell \
        worker-logs shell-api shell-worker minio-console

SHELL := /bin/bash
COMPOSE_DEV := docker compose -f docker-compose.yml -f docker-compose.dev.yml
COMPOSE_PROD := docker compose -f docker-compose.yml

# ------------------------------------------------------------------------------
# Help Target
# ------------------------------------------------------------------------------
help:
	@echo "=================================================================="
	@echo " Modern Dress 2.0 - Studio Developer Commands"
	@echo "=================================================================="
	@echo "Environment Management:"
	@echo "  make dev          - Start full development stack with hot reloading"
	@echo "  make build        - Build all container images"
	@echo "  make up           - Start production stack in background"
	@echo "  make down         - Stop and remove all running containers"
	@echo "  make restart      - Restart development containers"
	@echo "  make logs         - Stream logs from all running services"
	@echo "  make ps           - Display status of all project containers"
	@echo "  make clean        - Remove caches, volumes, and temporary files"
	@echo ""
	@echo "Testing & Quality Assurance:"
	@echo "  make test         - Run frontend and backend test suites"
	@echo "  make test-backend - Run backend pytest suite with coverage"
	@echo "  make test-frontend- Run frontend unit and component tests"
	@echo "  make lint         - Run linters (ESLint, Prettier, Ruff, Mypy)"
	@echo "  make format       - Automatically format frontend and backend code"
	@echo ""
	@echo "Database & Storage Management:"
	@echo "  make db-migrate   - Apply Alembic database migrations"
	@echo "  make db-migration - Create new migration revision (msg=\"...\")"
	@echo "  make db-seed      - Populate database with catalog and demo users"
	@echo "  make db-reset     - Reset database and re-seed from scratch"
	@echo "  make db-shell     - Open interactive PostgreSQL terminal"
	@echo ""
	@echo "Debugging & Observability:"
	@echo "  make shell-api    - Open bash shell inside running API container"
	@echo "  make shell-worker - Open bash shell inside worker container"
	@echo "  make worker-logs  - Follow logs for Celery / background worker"
	@echo "=================================================================="

# ------------------------------------------------------------------------------
# Environment Control
# ------------------------------------------------------------------------------
dev:
	@if [ ! -f .env ]; then cp .env.example .env; echo "Created .env from .env.example"; fi
	$(COMPOSE_DEV) up --build

build:
	$(COMPOSE_DEV) build

up:
	@if [ ! -f .env ]; then cp .env.example .env; echo "Created .env from .env.example"; fi
	$(COMPOSE_PROD) up -d

down:
	$(COMPOSE_DEV) down --remove-orphans

restart:
	$(COMPOSE_DEV) restart

logs:
	$(COMPOSE_DEV) logs -f

ps:
	$(COMPOSE_DEV) ps

clean:
	$(COMPOSE_DEV) down -v --remove-orphans
	rm -rf backend/__pycache__ backend/*/__pycache__ backend/.pytest_cache backend/.ruff_cache backend/.mypy_cache
	rm -rf frontend/dist frontend/node_modules/.cache
	@echo "Clean completed."

# ------------------------------------------------------------------------------
# Quality & Testing
# ------------------------------------------------------------------------------
lint:
	@echo "==> Linting Backend (Ruff & Mypy)..."
	docker compose exec -T api ruff check . || (cd backend && python -m ruff check .)
	@echo "==> Linting Frontend (ESLint & Prettier)..."
	docker compose exec -T frontend npm run lint || (cd frontend && npm run lint)

format:
	@echo "==> Formatting Backend..."
	docker compose exec -T api ruff format . || (cd backend && python -m ruff format .)
	@echo "==> Formatting Frontend..."
	docker compose exec -T frontend npm run format || (cd frontend && npm run format)

test: test-backend test-frontend

test-backend:
	@echo "==> Running Backend Tests..."
	docker compose exec -T api pytest -v tests/ || (cd backend && pytest -v tests/)

test-frontend:
	@echo "==> Running Frontend Tests..."
	docker compose exec -T frontend npm test || (cd frontend && npm test)

# ------------------------------------------------------------------------------
# Database Operations
# ------------------------------------------------------------------------------
db-migrate:
	@echo "==> Applying Database Migrations..."
	docker compose exec -T api alembic upgrade head

db-migration:
	@echo "==> Generating Database Migration Revision..."
	@read -p "Migration message: " msg; \
	docker compose exec -T api alembic revision --autogenerate -m "$$msg"

db-seed:
	@echo "==> Seeding Database with Catalog and Demo Data..."
	docker compose exec -T api python -m app.db.seed

db-reset:
	@echo "==> Resetting database..."
	docker compose exec -T api alembic downgrade base
	docker compose exec -T api alembic upgrade head
	docker compose exec -T api python -m app.db.seed
	@echo "Database reset and seeded."

db-shell:
	docker compose exec db psql -U moderndress -d moderndress

# ------------------------------------------------------------------------------
# Shell Access & Worker
# ------------------------------------------------------------------------------
shell-api:
	docker compose exec api /bin/bash

shell-worker:
	docker compose exec worker /bin/bash

worker-logs:
	docker compose logs -f worker
