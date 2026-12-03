# Modern Dress 2.0 Backend

Production-grade FastAPI backend for Modern Dress 2.0 — an AI-powered virtual fashion studio.

## Architecture & Features

- **Framework**: FastAPI with Pydantic v2 schemas and SQLAlchemy 2.0 async engine.
- **Database**: SQLite with `aiosqlite` for local development, PostgreSQL with `asyncpg` for staging/production.
- **Authentication**: JWT Bearer tokens with bcrypt password hashing and user profiles.
- **Media Ingestion & Storage**: Private object storage with MIME type checking, magic-byte inspection, Pillow image validation, and expiring cryptographically signed URLs.
- **Fashion Catalog**: Multi-faceted search and filtering across categories, subcategories, silhouettes, colors, materials, style tags, and prices.
- **Virtual Try-On (VTON)**: Asynchronous state machine (CREATED → QUEUED → PREPROCESSING → PROCESSING → POSTPROCESSING → SUCCEEDED / FAILED / CANCELLED) with decoupled provider adapters.
- **Body Analysis**: Landmark extraction, proportions advisory estimation, and image lighting suitability scoring.
- **Outfit Builder**: Multi-layer outfit composition (Top, Bottom, Dress, Outerwear, Footwear, Accessories, Jewelry, Bags, Hats) with deterministic compatibility rules.
- **Recommendations**: Grounded content-based ranking engine integrating explicit preferences and feedback signals (like, dislike, save, hide).
- **Observability**: Structured JSON/console logging with structlog, request ID tracking via `X-Request-ID`, and rate limiting.

## Quickstart

### 1. Environment Setup
```bash
cp .env.example .env
uv venv --python 3.12 .venv
uv pip install -r requirements.txt --python .venv
```

### 2. Seed Database
```bash
uv run python scripts/seed_data.py
```

### 3. Run API Server
```bash
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Interactive API documentation available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
