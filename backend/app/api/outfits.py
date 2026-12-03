"""Outfit builder, look management, and wardrobe endpoints."""

import uuid
from typing import Annotated, List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.outfit import OutfitCreate, OutfitItemAdd, OutfitResponse, OutfitUpdate
from app.services.outfit_service import OutfitService

router = APIRouter(prefix="/outfits", tags=["Outfit Builder & Wardrobe"])


@router.get("", response_model=List[OutfitResponse])
async def list_outfits(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    is_favorite: Optional[bool] = Query(None, description="Filter favorites"),
) -> List[OutfitResponse]:
    """Retrieve saved outfit looks and wardrobe ensembles for member."""
    service = OutfitService(db)
    return await service.list_user_outfits(current_user.id, is_favorite=is_favorite)


@router.post("", response_model=OutfitResponse, status_code=status.HTTP_201_CREATED)
async def create_outfit(
    payload: OutfitCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> OutfitResponse:
    """Create a new layered outfit ensemble."""
    service = OutfitService(db)
    return await service.create_outfit(payload, current_user.id)


@router.get("/{outfit_id}", response_model=OutfitResponse)
async def get_outfit(
    outfit_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> OutfitResponse:
    """Retrieve outfit look composition and assigned garments."""
    service = OutfitService(db)
    return await service.get_outfit_response(outfit_id, current_user.id)


@router.put("/{outfit_id}", response_model=OutfitResponse)
async def update_outfit(
    outfit_id: uuid.UUID,
    payload: OutfitUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> OutfitResponse:
    """Update outfit name, preset, notes, or favorite status."""
    service = OutfitService(db)
    return await service.update_outfit(outfit_id, payload, current_user.id)


@router.delete("/{outfit_id}", status_code=status.HTTP_200_OK)
async def delete_outfit(
    outfit_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict:
    """Delete a saved outfit look."""
    service = OutfitService(db)
    await service.delete_outfit(outfit_id, current_user.id)
    return {"status": "ok", "message": "Outfit look removed successfully"}


@router.post("/{outfit_id}/items", response_model=OutfitResponse, status_code=status.HTTP_201_CREATED)
async def add_item_to_outfit(
    outfit_id: uuid.UUID,
    payload: OutfitItemAdd,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> OutfitResponse:
    """Add a garment layer to an existing outfit look."""
    service = OutfitService(db)
    return await service.add_item_to_outfit(outfit_id, payload, current_user.id)


@router.delete("/{outfit_id}/items/{item_id}", response_model=OutfitResponse)
async def remove_item_from_outfit(
    outfit_id: uuid.UUID,
    item_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> OutfitResponse:
    """Remove a garment layer from an outfit."""
    service = OutfitService(db)
    return await service.remove_item_from_outfit(outfit_id, item_id, current_user.id)
