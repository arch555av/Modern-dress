"""Authentication and identity lifecycle service."""

from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.profile import UserProfile
from app.models.user import User
from app.schemas.user import TokenResponse, UserCreate, UserLogin, UserResponse
from app.utils.errors import ConflictError, UnauthorizedError
from app.utils.security import create_access_token, get_password_hash, verify_password


class AuthService:
    """Handles member registration, authentication credentials, and session tokens."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def register_user(self, payload: UserCreate) -> UserResponse:
        """Register a new user account with an empty initial profile."""
        # Check email uniqueness
        existing_stmt = select(User).where(User.email == payload.email.lower().strip())
        existing = await self.db.execute(existing_stmt)
        if existing.scalar_one_or_none():
            raise ConflictError(
                message="An account with this email address already exists.",
                code="EMAIL_ALREADY_REGISTERED",
            )

        hashed_password = get_password_hash(payload.password)
        new_user = User(
            email=payload.email.lower().strip(),
            hashed_password=hashed_password,
            full_name=payload.full_name.strip(),
            is_active=True,
            is_verified=False,
            is_admin=False,
        )
        self.db.add(new_user)
        await self.db.flush()

        # Create accompanying UserProfile
        profile = UserProfile(
            user_id=new_user.id,
            preferred_styles=[],
            preferred_occasions=[],
            preferred_colors=[],
            fit_preference="regular",
            onboarding_completed=False,
            privacy_consent=False,
        )
        self.db.add(profile)
        await self.db.commit()
        await self.db.refresh(new_user)
        return UserResponse.model_validate(new_user)

    async def authenticate_user(self, payload: UserLogin) -> TokenResponse:
        """Verify login credentials and issue signed JWT access token."""
        stmt = select(User).where(User.email == payload.email.lower().strip())
        result = await self.db.execute(stmt)
        user = result.scalar_one_or_none()

        if not user or not verify_password(payload.password, user.hashed_password):
            raise UnauthorizedError(
                message="Invalid email address or password.",
                code="INVALID_CREDENTIALS",
            )

        if not user.is_active:
            raise UnauthorizedError(
                message="This account has been deactivated. Please contact studio support.",
                code="ACCOUNT_DEACTIVATED",
            )

        token = create_access_token(
            subject=str(user.id),
            is_admin=user.is_admin,
        )

        user_response = UserResponse.model_validate(user)
        return TokenResponse(
            access_token=token,
            expires_in=604800,  # 7 days in seconds
            user=user_response,
        )
