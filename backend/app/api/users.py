"""User profile, styling preferences, and account management endpoints."""

from typing import Annotated
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.profile import ProfileResponse, ProfileUpdate, StylePreferences
from app.schemas.user import UserResponse, UserUpdate
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["Users & Profiles"])


@router.get("/profile", response_model=ProfileResponse)
async def get_profile(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ProfileResponse:
    """Retrieve personal styling profile and sizing preferences."""
    service = UserService(db)
    return await service.get_user_profile(current_user.id)


@router.put("/profile", response_model=ProfileResponse)
async def update_profile(
    payload: ProfileUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ProfileResponse:
    """Update personal profile, physical details, or consent status."""
    service = UserService(db)
    return await service.update_profile(current_user.id, payload)


@router.put("/preferences", response_model=ProfileResponse)
async def update_preferences(
    payload: StylePreferences,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ProfileResponse:
    """Update explicit style, color, occasion, and budget preferences."""
    service = UserService(db)
    return await service.update_preferences(current_user.id, payload)


@router.put("/account", response_model=UserResponse)
async def update_account(
    payload: UserUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> UserResponse:
    """Update user account credentials or display name."""
    service = UserService(db)
    return await service.update_account(current_user.id, payload)


@router.delete("/account", status_code=status.HTTP_200_OK)
async def delete_account(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict:
    """Permanently delete user account and all personal media assets (GDPR compliant)."""
    service = UserService(db)
    await service.delete_account(current_user.id)
    return {"status": "ok", "message": "Account and all associated personal data permanently removed."}
