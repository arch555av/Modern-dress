"""Virtual Try-On pipeline execution and job status endpoints."""

import uuid
from typing import Annotated, List
from fastapi import APIRouter, Depends, Query, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db, get_request_id
from app.models.user import User
from app.schemas.tryon import JobStatusResponse, TryOnJobCreate, TryOnJobResponse, TryOnResultResponse
from app.services.tryon_service import TryOnService
from app.utils.errors import NotFoundError

router = APIRouter(prefix="/tryon", tags=["Virtual Try-On"])


@router.post("/jobs", response_model=TryOnJobResponse, status_code=status.HTTP_201_CREATED)
async def create_tryon_job(
    payload: TryOnJobCreate,
    request: Request,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> TryOnJobResponse:
    """Submit a photo and garment for virtual try-on processing."""
    request_id = get_request_id(request)
    service = TryOnService(db)
    return await service.create_job(payload, current_user.id, request_id=request_id)


@router.get("/jobs", response_model=List[TryOnJobResponse])
async def list_tryon_jobs(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
) -> List[TryOnJobResponse]:
    """List virtual try-on generation history for the current member."""
    service = TryOnService(db)
    return await service.list_user_jobs(current_user.id, limit=limit, offset=offset)


@router.get("/jobs/{job_id}", response_model=TryOnJobResponse)
async def get_tryon_job(
    job_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> TryOnJobResponse:
    """Retrieve virtual try-on job entity and current status."""
    service = TryOnService(db)
    return await service.get_job_response(job_id, current_user.id)


@router.get("/jobs/{job_id}/status", response_model=JobStatusResponse)
async def get_tryon_status(
    job_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> JobStatusResponse:
    """Lightweight polling endpoint for real-time generation progress."""
    service = TryOnService(db)
    return await service.get_job_status(job_id, current_user.id)


@router.get("/jobs/{job_id}/result", response_model=TryOnResultResponse)
async def get_tryon_result(
    job_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> TryOnResultResponse:
    """Retrieve output visual result for a completed try-on job."""
    service = TryOnService(db)
    job = await service.get_job_response(job_id, current_user.id)
    if not job.result:
        raise NotFoundError(message="Try-on result is not ready or job failed", code="RESULT_NOT_READY")
    return job.result


@router.post("/jobs/{job_id}/cancel", response_model=TryOnJobResponse)
async def cancel_tryon_job(
    job_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> TryOnJobResponse:
    """Cancel a pending or queued virtual try-on task."""
    service = TryOnService(db)
    return await service.cancel_job(job_id, current_user.id)
