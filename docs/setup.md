# Modern Dress 2.0 — Installation & Operations Setup Guide

This guide details setting up Modern Dress 2.0 locally for development, staging, and containerized deployment.

---

## 1. System Requirements

### Hardware Prerequisites
- **CPU**: 4 cores minimum (8 cores recommended for concurrent local processing)
- **RAM**: 8 GB minimum (16 GB recommended when running Docker Compose with MinIO and Redis)
- **Disk Space**: At least 10 GB free space for Docker images, database volumes, and media caches
- **GPU (Optional)**: NVIDIA GPU with CUDA 12+ if running local PyTorch VTON models instead of hosted API providers.

### Software Prerequisites
- **Operating System**: Windows 11 / WSL2, macOS (Apple Silicon or Intel), or Linux (Ubuntu 22.04+ recommended)
- **Docker**: Docker Engine 24.0+ and Docker Compose v2.20+
- **Node.js**: v22.x LTS and npm 10.x+
- **Python**: 3.12+ (or Python managed via `uv` or `pyenv`)

---

## 2. Quickstart with Docker Compose (Recommended)

Modern Dress 2.0 provides a single orchestrated development stack.

### Step 1: Clone Repository & Create Environment Configuration
```bash
cd "e:\Modern Dress"
cp .env.example .env
```

Review `.env` and verify defaults. For standard local development, the default mock and development provider keys work out-of-the-box without requiring external paid API keys.

### Step 2: Launch All Services
```bash
# Using Makefile
make dev

# OR using Docker Compose directly
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

This starts:
- `db` (PostgreSQL 16) on port `5432`
- `redis` (Redis 7) on port `6379`
- `minio` (S3 Object Storage) on ports `9000` (API) & `9001` (Console)
- `minio-init` (Auto-creates the `moderndress-media` private bucket)
- `api` (FastAPI with hot reload) on port `8000`
- `worker` (Celery background worker) with auto-reload
- `frontend` (Vite / React dev server) on port `3000`

### Step 3: Run Database Migrations
In a separate terminal:
```bash
make db-migrate
# OR: docker compose exec -T api alembic upgrade head
```

### Step 4: Seed Sample Fashion Catalog and Test Accounts
```bash
make db-seed
# OR: docker compose exec -T api python -m app.db.seed
```

This creates:
- Admin Account: `admin@moderndress.internal` / `AdminPass!2026`
- Demo User: `demo@moderndress.internal` / `DemoPass!2026`
- Sample high-fashion garments spanning blazers, trousers, silks, dresses, and footwear.

### Step 5: Verify Running Endpoints

| Service | URL | Default Credentials |
| :--- | :--- | :--- |
| **Frontend Studio** | http://localhost:3000 | `demo@moderndress.internal` / `DemoPass!2026` |
| **Interactive API Docs**| http://localhost:8000/docs | Swagger UI |
| **API Health Check** | http://localhost:8000/health | `{"status":"healthy"}` |
| **MinIO Web Console** | http://localhost:9001 | `moderndress` / `moderndress123` |
| **PostgreSQL** | `localhost:5432` | DB: `moderndress`, User: `moderndress`, Pass: `moderndress` |
| **Redis** | `localhost:6379` | Standard unauthenticated local instance |

---

## 3. Local Native Development (Without Containers for Frontend/Backend)

If you prefer executing the frontend and FastAPI code directly on your host machine for faster IDE debugging:

### Step 1: Start Supporting Infrastructure Only
```bash
docker compose up -d db redis minio minio-init
```

### Step 2: Configure Local Python Backend
```bash
cd backend

# Create virtualenv using uv or standard venv
python -m venv .venv

# Activate virtual environment
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r requirements-dev.txt

# Run migrations
alembic upgrade head

# Seed data
python -m app.db.seed

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```

In another terminal, start the background worker:
```bash
cd backend
.venv\Scripts\Activate.ps1
python -m app.worker
```

### Step 3: Configure Frontend
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000`.

---

## 4. Troubleshooting Common Issues

### Issue 1: Port `5432` or `6379` is already in use
**Cause**: A local PostgreSQL or Redis instance is already running on your machine.  
**Solution**: Stop local services, or edit the exposed ports in `.env`:
```env
POSTGRES_PORT=5433
REDIS_PORT=6380
```
Update your `DATABASE_URL` and `REDIS_URL` accordingly.

### Issue 2: MinIO Bucket `moderndress-media` does not exist
**Cause**: The `minio-init` container ran before MinIO became healthy.  
**Solution**:
```bash
docker compose restart minio-init
# Or create it manually via MinIO Console at http://localhost:9001
```

### Issue 3: File Uploads Fail with CORS or Pre-signed URL Error
**Cause**: Hostname mismatch between Docker internal network (`minio:9000`) and host browser (`localhost:9000`).  
**Solution**: Ensure `MINIO_PUBLIC_ENDPOINT=http://localhost:9000` is set in your `.env`.

### Issue 4: Docker Container Fails to Build on Windows (CRLF Line Endings)
**Cause**: Windows git checkout converted shell scripts or entrypoints to CRLF.  
**Solution**: Configure git to checkout LF:
```bash
git config --global core.autocrlf false
```
Or run `dos2unix` on any `.sh` scripts.
