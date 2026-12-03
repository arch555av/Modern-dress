"""Pydantic v2 schemas for Virtual Try-On Jobs and Results."""

import uuid
from datetime import datetime
from typing import Any, Dict, Optional
from pydantic import BaseModel, ConfigDict, Field

from app.models.tryon import TryOnMode, TryOnStatus
from app.schemas.media import MediaAssetResponse
from app.schemas.garment import GarmentResponse


class TryOnJobCreate(BaseModel):
    """Initiate an async virtual try-on generation job."""
    person_media_id: uuid.UUID = Field(..., description="ID of uploaded person photo")
    garment_id: uuid.UUID = Field(..., description="ID of catalog garment to fit")
    mode: TryOnMode = Field(default=TryOnMode.PHOTO)
    config: Dict[str, Any] = Field(default_factory=dict, description="Generation parameters (lighting, pose preserve)")


class TryOnResultResponse(BaseModel):
    """Result of completed try-on generation."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    job_id: uuid.UUID
    result_media_id: uuid.UUID
    quality_score: Optional[float] = None
    provider_metadata: Dict[str, Any]
    result_media: Optional[MediaAssetResponse] = None
    created_at: datetime


class TryOnJobResponse(BaseModel):
    """Full try-on job entity details."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    person_media_id: uuid.UUID
    garment_id: uuid.UUID
    mode: TryOnMode
    status: TryOnStatus
    priority: int
    provider_name: str
    model_version: str
    config_json: Dict[str, Any]
    error_message: Optional[str] = None
    error_code: Optional[str] = None
    retry_count: int
    max_retries: int
    queued_at: Optional[datetime] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    processing_duration_ms: Optional[int] = None
    request_id: Optional[str] = None
    created_at: datetime
    garment: Optional[GarmentResponse] = None
    person_media: Optional[MediaAssetResponse] = None
    result: Optional[TryOnResultResponse] = None


class JobStatusResponse(BaseModel):
    """Lightweight polling status response."""
    id: uuid.UUID
    status: TryOnStatus
    error_message: Optional[str] = None
    processing_duration_ms: Optional[int] = None
    completed_at: Optional[datetime] = None
    result_url: Optional[str] = None
