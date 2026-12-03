"""Body analysis and landmark estimation endpoints."""

import uuid
from typing import Annotated
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.body_analysis import BodyAnalysisCreate, BodyAnalysisResponse
from app.services.body_analysis_service import BodyAnalysisService

router = APIRouter(prefix="/body-analysis", tags=["Body Analysis"])


@router.post("", response_model=BodyAnalysisResponse, status_code=status.HTTP_201_CREATED)
async def analyze_photo(
    payload: BodyAnalysisCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> BodyAnalysisResponse:
    """Analyze uploaded photo for pose landmarks, proportions, and lighting suitability."""
    service = BodyAnalysisService(db)
    return await service.create_and_run_analysis(payload, current_user.id)


@router.get("/{analysis_id}", response_model=BodyAnalysisResponse)
async def get_analysis(
    analysis_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> BodyAnalysisResponse:
    """Retrieve body analysis result by ID."""
    service = BodyAnalysisService(db)
    return await service.get_analysis_by_id(analysis_id, current_user.id)
