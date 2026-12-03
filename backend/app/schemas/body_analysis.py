"""Pydantic v2 schemas for Body Analysis."""

import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field

from app.models.body_analysis import AnalysisStatus, AnalysisType


class BodyAnalysisCreate(BaseModel):
    """Trigger body analysis on an uploaded media asset."""
    media_asset_id: uuid.UUID = Field(..., description="ID of valid uploaded person photo")
    analysis_type: AnalysisType = Field(default=AnalysisType.FULL)


class BodyAnalysisResponse(BaseModel):
    """Body analysis extraction outcome."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    media_asset_id: uuid.UUID
    analysis_type: AnalysisType
    status: AnalysisStatus
    pose_landmarks: Optional[Dict[str, Any]] = None
    segmentation_mask_key: Optional[str] = None
    body_measurements: Optional[Dict[str, Any]] = Field(
        None,
        description="Estimated proportions (explicitly advisory, non-medical)"
    )
    image_suitability_score: float
    suitability_issues: List[str]
    provider_name: str
    model_version: str
    processing_duration_ms: Optional[int] = None
    created_at: datetime
