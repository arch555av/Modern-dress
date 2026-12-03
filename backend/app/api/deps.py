"""FastAPI dependency injection providers."""

import uuid
from typing import Annotated, Optional
from fastapi import Depends, Header, Request
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.utils.errors import ForbiddenError, UnauthorizedError
from app.utils.security import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)


async def get_current_user(
    token: Annotated[Optional[str], Depends(oauth2_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:
    """Validate bearer token and resolve authenticated User entity."""
    if not token:
        raise UnauthorizedError(message="Authentication credentials were not provided", code="AUTHENTICATION_REQUIRED")

    payload = decode_access_token(token)
    user_id_str: Optional[str] = payload.get("sub")
    if not user_id_str:
        raise UnauthorizedError(message="Invalid token payload", code="TOKEN_INVALID")

    try:
        user_id = uuid.UUID(user_id_str)
    except ValueError:
        raise UnauthorizedError(message="Invalid user identifier", code="TOKEN_INVALID")

    stmt = select(User).where(User.id == user_id)
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user:
        raise UnauthorizedError(message="User not found", code="USER_NOT_FOUND")
    if not user.is_active:
        raise UnauthorizedError(message="Account is inactive", code="ACCOUNT_INACTIVE")

    return user


async def get_current_active_user(
    current_user: Annotated[User, Depends(get_current_user)],
) -> User:
    """Ensure current user is active."""
    return current_user


async def get_current_admin(
    current_user: Annotated[User, Depends(get_current_user)],
) -> User:
    """Require user to possess administrative privileges."""
    if not current_user.is_admin:
        raise ForbiddenError(message="Administrator privileges required", code="ADMIN_REQUIRED")
    return current_user


async def get_optional_user(
    token: Annotated[Optional[str], Depends(oauth2_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Optional[User]:
    """Resolve current user if token is present, else None."""
    if not token:
        return None
    try:
        payload = decode_access_token(token)
        user_id_str = payload.get("sub")
        if not user_id_str:
            return None
        user_id = uuid.UUID(user_id_str)
        stmt = select(User).where(User.id == user_id)
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()
        if user and user.is_active:
            return user
    except Exception:
        pass
    return None


def get_request_id(request: Request) -> Optional[str]:
    """Retrieve current request ID from state."""
    return getattr(request.state, "request_id", None)
