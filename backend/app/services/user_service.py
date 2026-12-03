"""User profile and account administration service."""

import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.profile import UserProfile
from app.models.user import User
from app.schemas.profile import ProfileResponse, ProfileUpdate, StylePreferences
from app.schemas.user import UserResponse, UserUpdate
from app.utils.errors import NotFoundError
from app.utils.security import get_password_hash


class UserService:
    """Manages member accounts, preference calibration, and account deletion."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_user_by_id(self, user_id: uuid.UUID) -> User:
        """Fetch user by primary key with profile loaded."""
        stmt = select(User).where(User.id == user_id)
        result = await self.db.execute(stmt)
        user = result.scalar_one_or_none()
        if not user:
            raise NotFoundError(message="User not found", code="USER_NOT_FOUND")
        return user

    async def get_user_profile(self, user_id: uuid.UUID) -> ProfileResponse:
        """Retrieve profile associated with a user."""
        stmt = select(UserProfile).where(UserProfile.user_id == user_id)
        result = await self.db.execute(stmt)
        profile = result.scalar_one_or_none()
        if not profile:
            raise NotFoundError(message="User profile not found", code="PROFILE_NOT_FOUND")
        return ProfileResponse.model_validate(profile)

    async def update_profile(self, user_id: uuid.UUID, payload: ProfileUpdate) -> ProfileResponse:
        """Update user profile fields, style parameters, or onboarding consent."""
        stmt = select(UserProfile).where(UserProfile.user_id == user_id)
        result = await self.db.execute(stmt)
        profile = result.scalar_one_or_none()

        if not profile:
            # Create if it didn't exist
            profile = UserProfile(user_id=user_id)
            self.db.add(profile)

        update_data = payload.model_dump(exclude_unset=True)
        if "privacy_consent" in update_data and update_data["privacy_consent"] is True:
            profile.consent_at = datetime.now(timezone.utc)

        for key, val in update_data.items():
            setattr(profile, key, val)

        await self.db.commit()
        await self.db.refresh(profile)
        return ProfileResponse.model_validate(profile)

    async def update_preferences(self, user_id: uuid.UUID, prefs: StylePreferences) -> ProfileResponse:
        """Update explicit style preferences."""
        stmt = select(UserProfile).where(UserProfile.user_id == user_id)
        result = await self.db.execute(stmt)
        profile = result.scalar_one_or_none()

        if not profile:
            profile = UserProfile(user_id=user_id)
            self.db.add(profile)

        profile.preferred_styles = prefs.preferred_styles
        profile.preferred_occasions = prefs.preferred_occasions
        profile.preferred_colors = prefs.preferred_colors
        profile.fit_preference = prefs.fit_preference
        profile.budget_range_min = prefs.budget_range_min
        profile.budget_range_max = prefs.budget_range_max

        await self.db.commit()
        await self.db.refresh(profile)
        return ProfileResponse.model_validate(profile)

    async def update_account(self, user_id: uuid.UUID, payload: UserUpdate) -> UserResponse:
        """Update user account credentials or name."""
        user = await self.get_user_by_id(user_id)
        if payload.full_name is not None:
            user.full_name = payload.full_name
        if payload.password is not None:
            user.hashed_password = get_password_hash(payload.password)

        await self.db.commit()
        await self.db.refresh(user)
        return UserResponse.model_validate(user)

    async def delete_account(self, user_id: uuid.UUID) -> None:
        """Completely delete user account and associated personal data (GDPR compliant)."""
        user = await self.get_user_by_id(user_id)
        await self.db.delete(user)
        await self.db.commit()
