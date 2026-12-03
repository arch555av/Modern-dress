"""Studio administration and management endpoints."""

import uuid
from typing import Annotated, Any, Dict, List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_admin, get_db
from app.models.tryon import TryOnJob, TryOnResult
from app.models.user import User
from app.schemas.garment import GarmentCreate, GarmentResponse, GarmentUpdate
from app.schemas.tryon import TryOnJobResponse
from app.services.analytics_service import AnalyticsService
from app.services.garment_service import GarmentService
from app.services.media_service import MediaService

router = APIRouter(prefix="/admin", tags=["Studio Administration"])


@router.get("/stats")
async def get_admin_stats(
    current_admin: Annotated[User, Depends(get_current_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Dict[str, Any]:
    """Retrieve studio-wide operation metrics, usage volume, and AI pipeline health."""
    analytics = AnalyticsService(db)
    return await analytics.get_studio_stats()


@router.get("/jobs", response_model=List[TryOnJobResponse])
async def list_all_jobs(
    current_admin: Annotated[User, Depends(get_current_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
) -> List[TryOnJobResponse]:
    """Inspect all system try-on jobs for observability and debugging."""
    media_service = MediaService(db)
    stmt = (
        select(TryOnJob)
        .options(
            selectinload(TryOnJob.person_media),
            selectinload(TryOnJob.garment),
            selectinload(TryOnJob.result).selectinload(TryOnResult.result_media),
        )
        .order_by(TryOnJob.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    result = await db.execute(stmt)
    jobs = result.scalars().all()
    responses = []
    for j in jobs:
        resp = TryOnJobResponse.model_validate(j)
        if resp.person_media:
            resp.person_media.url = media_service.generate_signed_url(j.person_media)
        if resp.result and resp.result.result_media:
            resp.result.result_media.url = media_service.generate_signed_url(j.result.result_media)
        responses.append(resp)
    return responses


@router.post("/garments", response_model=GarmentResponse, status_code=status.HTTP_201_CREATED)
async def admin_create_garment(
    payload: GarmentCreate,
    current_admin: Annotated[User, Depends(get_current_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> GarmentResponse:
    """Publish a new garment into the catalog."""
    service = GarmentService(db)
    return await service.create_garment(payload)


@router.put("/garments/{garment_id}", response_model=GarmentResponse)
async def admin_update_garment(
    garment_id: uuid.UUID,
    payload: GarmentUpdate,
    current_admin: Annotated[User, Depends(get_current_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> GarmentResponse:
    """Modify catalog item specifications."""
    service = GarmentService(db)
    return await service.update_garment(garment_id, payload)
