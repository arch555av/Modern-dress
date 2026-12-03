"""Personalized recommendations and style feedback endpoints."""

from typing import Annotated, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.recommendation import RecommendationType
from app.models.user import User
from app.schemas.recommendation import FeedbackCreate, FeedbackResponse, RecommendationResponse
from app.services.recommendation_service import RecommendationService

router = APIRouter(prefix="/recommendations", tags=["Styling Recommendations"])


@router.get("", response_model=RecommendationResponse)
@router.get("/curated", response_model=RecommendationResponse)
async def get_recommendations(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    recommendation_type: RecommendationType = RecommendationType.GARMENT,
    limit: int = Query(10, ge=1, le=50),
    refresh: bool = Query(False, description="Force generate fresh recommendation set"),
) -> RecommendationResponse:
    """Retrieve grounded personalized recommendations calibrated to member taste."""
    service = RecommendationService(db)
    if not refresh:
        latest = await service.get_latest_recommendation(current_user.id)
        if latest:
            return latest

    return await service.generate_recommendations(
        user_id=current_user.id,
        recommendation_type=recommendation_type,
        limit=limit,
    )


@router.post("/feedback", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
async def submit_feedback(
    payload: FeedbackCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> FeedbackResponse:
    """Log an interaction signal (like, dislike, save, hide) to refine future recommendations."""
    service = RecommendationService(db)
    return await service.log_feedback(payload, current_user.id)
