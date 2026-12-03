"""Pydantic v2 schemas for Outfit Builder and Looks."""

import uuid
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field

from app.models.outfit import OutfitLayer, OutfitPreset
from app.schemas.garment import GarmentResponse
from app.schemas.media import MediaAssetResponse


class OutfitItemAdd(BaseModel):
    """Add a garment item to an outfit."""
    garment_id: uuid.UUID
    layer: OutfitLayer
    position_order: int = 0
    is_locked: bool = False


class OutfitItemResponse(BaseModel):
    """Garment assignment item inside an outfit."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    outfit_id: uuid.UUID
    garment_id: uuid.UUID
    layer: OutfitLayer
    position_order: int
    is_locked: bool
    added_at: datetime
    garment: Optional[GarmentResponse] = None


class OutfitCreate(BaseModel):
    """Create a new curated look/outfit."""
    name: str = Field(..., min_length=1, max_length=255)
    occasion: Optional[str] = None
    preset: OutfitPreset = OutfitPreset.CUSTOM
    preview_media_id: Optional[uuid.UUID] = None
    is_favorite: bool = False
    notes: Optional[str] = None
    items: List[OutfitItemAdd] = Field(default_factory=list)


class OutfitUpdate(BaseModel):
    """Update outfit details."""
    name: Optional[str] = None
    occasion: Optional[str] = None
    preset: Optional[OutfitPreset] = None
    preview_media_id: Optional[uuid.UUID] = None
    is_favorite: Optional[bool] = None
    notes: Optional[str] = None


class OutfitResponse(BaseModel):
    """Full outfit response with nested items."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    name: str
    occasion: Optional[str] = None
    preset: OutfitPreset
    preview_media_id: Optional[uuid.UUID] = None
    is_favorite: bool
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    items: List[OutfitItemResponse] = Field(default_factory=list)
    preview_media: Optional[MediaAssetResponse] = None
