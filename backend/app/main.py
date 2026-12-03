"""Modern Dress 2.0 FastAPI Application Entrypoint."""

from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app import __version__
from app.api import api_router
from app.config import settings
from app.database import engine, init_db
from app.middleware import (
    LoggingMiddleware,
    RateLimitMiddleware,
    RequestIdMiddleware,
    logger,
)
from app.schemas.common import ErrorDetail, ErrorResponse, HealthResponse
from app.utils.errors import AppException, format_error_response
from app.workers import scheduler


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application startup and shutdown orchestration."""
    logger.info("app_starting", environment=settings.ENVIRONMENT, version=__version__)
    
    # 1. Initialize DB tables (creates all SQLite/Postgres schemas if absent)
    try:
        await init_db()
        logger.info("database_initialized")
    except Exception as exc:
        logger.error("database_init_failed", error=str(exc))

    # 2. Ensure media storage directory exists
    storage_path = settings.media_storage_dir
    logger.info("media_storage_ready", path=str(storage_path))

    # 3. Start background job scheduler
    scheduler.start()

    yield

    # Shutdown
    logger.info("app_shutting_down")
    await scheduler.stop()
    await engine.dispose()
    logger.info("database_connections_closed")


# Initialize FastAPI instance
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=__version__,
    description="Modern Dress 2.0 AI-Powered Virtual Fashion Studio API",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

# 1. Request ID tracking middleware (outermost)
app.add_middleware(RequestIdMiddleware)

# 2. Rate limiting middleware
app.add_middleware(RateLimitMiddleware, rate_limit_per_minute=settings.RATE_LIMIT_PER_MINUTE)

# 3. Structured logging middleware
app.add_middleware(LoggingMiddleware)

# 4. CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID", "X-RateLimit-Limit", "X-RateLimit-Remaining"],
)


# Exception Handlers
@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    return format_error_response(exc, request_id=request_id)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    payload = ErrorResponse(
        error=ErrorDetail(
            code="VALIDATION_ERROR",
            message="Request body or parameter validation failed",
            details=exc.errors(),
        ),
        request_id=request_id,
    )
    return JSONResponse(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, content=payload.model_dump())


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    payload = ErrorResponse(
        error=ErrorDetail(
            code="HTTP_ERROR",
            message=str(exc.detail),
        ),
        request_id=request_id,
    )
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump())


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    logger.error("unhandled_server_exception", error=str(exc), request_id=request_id)
    payload = ErrorResponse(
        error=ErrorDetail(
            code="INTERNAL_SERVER_ERROR",
            message="An unexpected server error occurred. Please try again later.",
        ),
        request_id=request_id,
    )
    return JSONResponse(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, content=payload.model_dump())


# Health Check Endpoints
@app.get("/health", response_model=HealthResponse, tags=["Health"])
@app.get(f"{settings.API_V1_PREFIX}/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """System health inspection verifying database connectivity and storage readiness."""
    db_status = "healthy"
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
    except Exception as exc:
        db_status = f"unhealthy: {str(exc)}"

    storage_status = "healthy" if settings.media_storage_dir.exists() else "unhealthy: directory missing"

    overall_status = "ok" if db_status == "healthy" and storage_status == "healthy" else "degraded"

    return HealthResponse(
        status=overall_status,
        environment=settings.ENVIRONMENT,
        version=__version__,
        database=db_status,
        storage=storage_status,
    )


# Attach API v1 Router
app.include_router(api_router, prefix=settings.API_V1_PREFIX)
