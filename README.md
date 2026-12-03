# Modern Dress 2.0 — AI Virtual Fashion Studio

[![CI](https://github.com/arch555av/Modern-dress/actions/workflows/ci.yml/badge.svg)](https://github.com/arch555av/Modern-dress/actions/workflows/ci.yml)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%7C%20Python%203.12-009688)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20TypeScript-61DAFB)](https://react.dev)
[![Three.js](https://img.shields.io/badge/3D%20Engine-Three.js%20%7C%20R3F-000000)](https://docs.pmnd.rs/react-three-fiber)
[![Docker](https://img.shields.io/badge/Deploy-Docker%20Compose-2496ED)](https://www.docker.com)

**Modern Dress 2.0** is an AI-powered virtual fashion studio and multi-modal fitting platform built with a luxury editorial aesthetic. It unifies **Photo-Based Virtual Try-On**, **Procedural 3D Anatomical Mannequin Visualization & Virtualize Training**, **Real-Time Live AR Camera Mirroring**, **Deterministic Multi-Layer Outfit Composition**, and an **Asynchronous FastAPI Domain Backend**.

> **Academic & Engineering Project** — Developed by **Avnish Pandey** ([@arch555av](https://github.com/arch555av)) | Enrollment: `B2455R101A1025` | Department of Computer Science, AKS University, Satna.

---

## Executive Summary & Key Capabilities

1. **Photo Fit Virtual Try-On Studio (`/studio`)**
   - **Dual-Input AI Drape Pipeline**: Visualizes Subject Portrait (`Input A`) + Selected Garment (`Input B`) → 33-point landmark extraction → Neural Drape Synthesis (`Converted Output`).
   - **Classroom & Evaluation Showcase Mode**: Includes 4 pre-calibrated models (**2 Women**: *Elena Rostova*, *Sophia Laurent*; **2 Men**: *Marcus Vance*, *Julian Sterling*) supporting instant switching across all 14 luxury garments, plus custom portrait upload (`DropZone`), live Before/After wipe (`CompareSlider`), neural mesh calibration sliders, and 1-click JPG export.
2. **3D Virtualize Training & Organic Anatomical Mannequins (`/three-d`)**
   - **Procedural Continuous Spline Geometry**: Replaces blocky meshes with `THREE.LatheGeometry` anatomical curves for both **Female (Hourglass Curves)** and **Male (Athletic V-Taper & Curved Pectorals)** bodies.
   - **Virtualize Training Suite**: Real-time motion cycles (*Atelier Idle*, *Runway Stride* with pendulum arm swing, *360° Turnaround*), height/shoulder/waist/hip proportion sliders, PBR material finishes (*Obsidian, Marble, Bronze, Natural*), wireframe inspection, and studio lighting presets.
3. **Live Camera AR Fitting Mirror (`/live-camera`)**
   - **Transparent Vector Garment Overlays**: Absolute-positioned SVG garment silhouettes (`GarmentSilhouette.tsx`) with zero opaque bounding boxes, real-time shoulder/sternum/waist alignment guides, on-screen D-Pad nudge calibration, snapshot capture compositor, and a **Studio Simulation Mirror** fallback when webcam hardware is unavailable.
4. **Curated Atelier Catalog & Deterministic Outfit Builder (`/catalog`, `/outfits`)**
   - 14 haute couture and menswear pieces (*Emerald Silk Velvet Column Gown, Silk Charmeuse Bias-Cut Slip Gown, Italian Virgin Wool Charcoal Suit, Midnight Navy Peak-Lapel Tuxedo, Double-Faced Cashmere Belted Trench, Raw Mulberry Silk Overshirt*, etc.) with variant swatches, sizing, and layering rules.
5. **Production-Ready FastAPI + SQLAlchemy Backend (`/api/v1`)**
   - Domain-driven modular monolith with JWT authentication, body/pose analysis endpoints, try-on job state machine & async background worker, private media handling with EXIF stripping, rate limiting, and OpenAPI docs.

---

## System Architecture

```
+-------------------------------------------------------------------------+
|               Modern Dress 2.0 Client (React 18 + TS + R3F)             |
|   Photo Try-On Studio  |  3D Mannequin Training  |  Live AR Camera      |
+------------------------------------+------------------------------------+
                                     | REST / JSON (Nginx Reverse Proxy)
                                     v
+-------------------------------------------------------------------------+
|                   FastAPI Domain Services Layer (/api/v1)               |
|  Auth & Security  |  Garments & Outfits  |  Body Analysis  |  Try-On    |
+------------------+-----------------------+-----------------+------------+
                   |                                         |
                   v                                         v
+----------------------------------+       +------------------------------+
|  SQLAlchemy 2.0 Async Database   |       |  Async Background Worker     |
|  (PostgreSQL 16 / SQLite Dev)    |       |  & Swappable AI Adapters     |
+----------------------------------+       +------------------------------+
```

For full architectural diagrams, database schemas, and testing details, see:
- [System Architecture Specification](docs/architecture.md)
- [REST API Reference (v1)](docs/api.md)
- [Setup & Operations Guide](docs/setup.md)
- [AI Provider Adapter Guide](docs/providers.md)
- [Full Academic Project Report (Markdown)](PROJECT_REPORT_AVNISH_PANDEY.md)
- [Academic Project Report (PDF)](Modern_Dress_2_0_Project_Report_Avnish_Pandey.pdf)
- [Academic Project Report (Word .docx)](Modern_Dress_2_0_Project_Report_Avnish_Pandey.docx)

---

## Prerequisites

- **Node.js**: v20+ / v22.x LTS and `npm` 10+
- **Python**: 3.12+ (or `uv`)
- **Docker**: Engine 24.0+ & Docker Compose v2.20+ *(optional for full containerized stack)*

---

## Quick Start

### Option A: Local Development (Frontend + Backend)

**1. Start the Backend API (`http://127.0.0.1:8000`)**
```bash
cd backend
python -m venv .venv

# Windows PowerShell:
.venv\Scripts\Activate.ps1
# Linux / macOS:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- Interactive Swagger API Docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

**2. Start the Frontend Studio (`http://localhost:3000`)**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

*(Windows users can also run `.\start_dev.ps1` or `start_dev.bat` from the project root.)*

### Option B: Full Containerized Stack (Docker Compose)

```bash
cp .env.example .env
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

---

## Testing & Verification

| Layer | Command | Coverage |
| :--- | :--- | :--- |
| **Frontend Build & Types** | `cd frontend && npm run build` | `tsc -b` + Vite production bundle |
| **Frontend Unit Tests** | `cd frontend && npx vitest run` | UI components, validators, API client (22 tests) |
| **Backend API & Worker Tests** | `cd backend && pytest` | Auth, garments, body analysis, security, rate limits, try-on (13 tests) |
| **Automation** | `make test` / `make lint` | Unified lint & test targets |

---

## Repository Structure

```text
Modern Dress/
├── .github/workflows/                 # CI & deployment GitHub Actions pipelines
├── backend/                           # FastAPI domain monolith, models, schemas, services & pytest suite
│   ├── alembic/                       # Database migrations
│   ├── app/
│   │   ├── adapters/                  # Swappable VTON, pose & stylist adapters
│   │   ├── api/v1/                    # Versioned REST routers
│   │   ├── core/                      # Config, async DB, JWT security, media storage
│   │   ├── models/                    # SQLAlchemy 2.0 ORM models
│   │   ├── schemas/                   # Pydantic v2 validation schemas
│   │   ├── services/                  # Business logic & job state machine
│   │   └── main.py                    # FastAPI entrypoint
│   ├── scripts/                       # Seed & utility scripts
│   └── tests/                         # Pytest integration & security tests
├── frontend/                          # React 18 + TypeScript + Tailwind + Three.js studio
│   ├── public/                        # Static assets & downloadable project bundles
│   └── src/
│       ├── components/                # UI primitives, Navbar, GarmentSilhouette SVG engine
│       ├── data/                      # Luxury garment catalog dataset (14 pieces)
│       ├── pages/                     # TryOnStudio, ThreeDViewer, LiveCamera, Catalog, Outfits
│       └── __tests__/                 # Vitest component, validator & API tests
├── docs/                              # Architecture, API, Setup & AI Provider specifications
├── PROJECT_REPORT_AVNISH_PANDEY.md    # Complete academic project report & documentation
├── Modern_Dress_2_0_Project_Report_Avnish_Pandey.pdf
├── Modern_Dress_2_0_Project_Report_Avnish_Pandey.docx
├── generate_report.py                 # Automated Word (.docx) report generator
├── generate_pdf_report.py             # Automated Edge headless PDF report generator
├── create_project_zip.py              # Curated project archive builder
├── docker-compose.yml                 # Production multi-service orchestration
├── docker-compose.dev.yml             # Development hot-reload overrides
├── Dockerfile.backend & Dockerfile.frontend
├── nginx.conf                         # Reverse proxy & SPA routing configuration
└── Makefile                           # Developer shortcuts
```

---

## Environment Configuration

Refer to [.env.example](.env.example) and [backend/.env.example](backend/.env.example) for all supported variables (`APP_ENV`, `SECRET_KEY`, `DATABASE_URL`, `REDIS_URL`, `VTON_PROVIDER`, `BODY_ANALYSIS_PROVIDER`, `VITE_API_URL`, etc.). Never commit `.env` files with production secrets.

---

## License

This project is intended for academic and portfolio demonstration under the MIT License.
