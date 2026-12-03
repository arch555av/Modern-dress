"""Pydantic v2 schemas for Garment Catalog items."""

import uuid
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field

from app.models.garment import GarmentCategory, GenderTarget


class GarmentAttributeSchema(BaseModel):
    """Key-value attribute schema."""
    model_config = ConfigDict(from_attributes=True)

    id: Optional[uuid.UUID] = None
    attribute_name: str
    attribute_value: str


class GarmentCreate(BaseModel):
    """Admin garment creation payload."""
    sku: str = Field(..., min_length=2, max_length=100)
    title: str = Field(..., min_length=2, max_length=255)
    description: str
    category: GarmentCategory
    subcategory: str
    colors: List[str] = Field(default_factory=list)
    sizes: List[str] = Field(default_factory=list)
    material: str
    pattern: Optional[str] = None
    price: float = Field(..., gt=0)
    currency: str = Field(default="USD")
    silhouette: Optional[str] = None
    fit_type: Optional[str] = None
    style_tags: List[str] = Field(default_factory=list)
    occasion_tags: List[str] = Field(default_factory=list)
    season_tags: List[str] = Field(default_factory=list)
    gender_target: GenderTarget = GenderTarget.UNISEX
    is_available: bool = True
    is_featured: bool = False
    primary_image_url: str
    image_urls: List[str] = Field(default_factory=list)
    tryon_compatible: bool = True
    garment_asset_url: Optional[str] = None
    attributes: List[GarmentAttributeSchema] = Field(default_factory=list)


class GarmentUpdate(BaseModel):
    """Admin garment partial update payload."""
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[GarmentCategory] = None
    subcategory: Optional[str] = None
    colors: Optional[List[str]] = None
    sizes: Optional[List[str]] = None
    material: Optional[str] = None
    pattern: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    currency: Optional[str] = None
    silhouette: Optional[str] = None
    fit_type: Optional[str] = None
    style_tags: Optional[List[str]] = None
    occasion_tags: Optional[List[str]] = None
    season_tags: Optional[List[str]] = None
    gender_target: Optional[GenderTarget] = None
    is_available: Optional[bool] = None
    is_featured: Optional[bool] = None
    primary_image_url: Optional[str] = None
    image_urls: Optional[List[str]] = None
    tryon_compatible: Optional[bool] = None
    garment_asset_url: Optional[str] = None


class GarmentResponse(BaseModel):
    """Garment response model."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    sku: str
    title: str
    description: str
    category: GarmentCategory
    subcategory: str
    colors: List[str]
    sizes: List[str]
    material: str
    pattern: Optional[str] = None
    price: float
    currency: str
    silhouette: Optional[str] = None
    fit_type: Optional[str] = None
    style_tags: List[str]
    occasion_tags: List[str]
    season_tags: List[str]
    gender_target: GenderTarget
    is_available: bool
    is_featured: bool
    primary_image_url: str
    image_urls: List[str]
    tryon_compatible: bool
    garment_asset_url: Optional[str] = None
    attributes: List[GarmentAttributeSchema] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class GarmentListResponse(BaseModel):
    """Paginated garment catalog response."""
    items: List[GarmentResponse]
    total: int
    page: int
    size: int
    pages: int


class GarmentFilter(BaseModel):
    """Search and filter parameters for garments."""
    category: Optional[GarmentCategory] = None
    subcategory: Optional[str] = None
    color: Optional[str] = None
    clothing_size: Optional[str] = None
    style_tag: Optional[str] = None
    occasion_tag: Optional[str] = None
    season_tag: Optional[str] = None
    gender_target: Optional[GenderTarget] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    is_featured: Optional[bool] = None
    search: Optional[str] = None
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
