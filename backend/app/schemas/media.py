"""Pydantic v2 schemas for Media Assets."""

import uuid
from datetime import datetime
from typing import Any, Dict, Optional
from pydantic import BaseModel, ConfigDict, Field

from app.models.media import MediaAssetType, MediaLifecycleState


class MediaAssetResponse(BaseModel):
    """Media asset metadata response."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: Optional[uuid.UUID] = None
    asset_type: MediaAssetType
    storage_key: str
    original_filename: str
    content_type: str
    file_size: int
    width: Optional[int] = None
    height: Optional[int] = None
    checksum_sha256: str
    lifecycle_state: MediaLifecycleState
    metadata_json: Optional[Dict[str, Any]] = None
    url: Optional[str] = Field(None, description="Signed download/view URL")
    created_at: datetime


class MediaUploadResponse(BaseModel):
    """Result of successful photo upload."""
    asset: MediaAssetResponse
    message: str = "Media uploaded successfully"
