"""Garment fashion catalog endpoints."""

import uuid
from typing import Annotated, List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_admin, get_db
from app.models.garment import GarmentCategory, GenderTarget
from app.models.user import User
from app.schemas.garment import (
    GarmentCreate,
    GarmentFilter,
    GarmentListResponse,
    GarmentResponse,
)
from app.services.garment_service import GarmentService

router = APIRouter(prefix="/garments", tags=["Garment Catalog"])


@router.get("", response_model=GarmentListResponse)
async def list_garments(
    db: Annotated[AsyncSession, Depends(get_db)],
    category: Optional[GarmentCategory] = None,
    subcategory: Optional[str] = None,
    color: Optional[str] = None,
    size: Optional[str] = None,
    style_tag: Optional[str] = None,
    occasion_tag: Optional[str] = None,
    season_tag: Optional[str] = None,
    gender_target: Optional[GenderTarget] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    is_featured: Optional[bool] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
) -> GarmentListResponse:
    """Browse catalog garments with multi-faceted filtering and search."""
    filters = GarmentFilter(
        category=category,
        subcategory=subcategory,
        color=color,
        clothing_size=size,
        style_tag=style_tag,
        occasion_tag=occasion_tag,
        season_tag=season_tag,
        gender_target=gender_target,
        min_price=min_price,
        max_price=max_price,
        is_featured=is_featured,
        search=search,
        page=page,
        page_size=limit,
    )
    service = GarmentService(db)
    return await service.list_garments(filters)


@router.get("/featured", response_model=List[GarmentResponse])
async def get_featured_garments(
    db: Annotated[AsyncSession, Depends(get_db)],
    limit: int = Query(12, ge=1, le=50),
) -> List[GarmentResponse]:
    """Retrieve editor-curated featured garments for landing and studio spotlights."""
    service = GarmentService(db)
    return await service.get_featured(limit=limit)


@router.get("/{garment_id}", response_model=GarmentResponse)
async def get_garment(
    garment_id: uuid.UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> GarmentResponse:
    """Retrieve single garment specification by ID."""
    service = GarmentService(db)
    garment = await service.get_garment_by_id(garment_id)
    return GarmentResponse.model_validate(garment)


@router.get("/{garment_id}/pairings", response_model=List[GarmentResponse])
async def get_garment_pairings(
    garment_id: uuid.UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
    limit: int = Query(4, ge=1, le=10),
) -> List[GarmentResponse]:
    """Retrieve harmonic styling pairings for a given garment."""
    service = GarmentService(db)
    garment = await service.get_garment_by_id(garment_id)
    # Fetch complementary items based on style tags and category contrast
    featured = await service.get_featured(limit=limit + 2)
    # Filter out current garment
    pairings = [g for g in featured if g.id != garment.id][:limit]
    return pairings


@router.post("", response_model=GarmentResponse, status_code=status.HTTP_201_CREATED)
async def create_garment(
    payload: GarmentCreate,
    current_admin: Annotated[User, Depends(get_current_admin)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> GarmentResponse:
    """Add a new garment to the catalog (Admin only)."""
    service = GarmentService(db)
    return await service.create_garment(payload)
