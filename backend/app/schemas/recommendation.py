"""Pydantic v2 schemas for Recommendations and Feedback."""

import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field

from app.models.recommendation import FeedbackAction, RecommendationType, TargetType


class FeedbackCreate(BaseModel):
    """Log an interaction signal (like/dislike/save/try_on)."""
    target_type: TargetType
    target_id: uuid.UUID
    action: FeedbackAction
    comment: Optional[str] = None


class FeedbackResponse(BaseModel):
    """Feedback acknowledgment response."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    target_type: TargetType
    target_id: uuid.UUID
    action: FeedbackAction
    comment: Optional[str] = None
    created_at: datetime


class RecommendationItem(BaseModel):
    """Garment item inside a recommendation bundle."""
    garment_id: uuid.UUID
    score: float
    match_reasons: List[str] = Field(default_factory=list)


class RecommendationResponse(BaseModel):
    """Personalized recommendation output."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    recommendation_type: RecommendationType
    context_json: Dict[str, Any]
    items: List[Dict[str, Any]]
    rationale: Optional[str] = None
    provider_name: str
    model_version: str
    was_shown: bool
    was_clicked: bool
    was_saved: bool
    created_at: datetime
