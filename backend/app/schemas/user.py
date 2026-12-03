"""Pydantic v2 schemas for User Authentication and Account Management."""

import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.schemas.profile import ProfileResponse


class UserCreate(BaseModel):
    """Registration request payload."""
    email: EmailStr = Field(..., description="Valid unique email address")
    password: str = Field(..., min_length=8, description="Password minimum 8 characters")
    full_name: str = Field(..., min_length=1, max_length=255, description="Full member name")


class UserLogin(BaseModel):
    """Authentication request payload."""
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    """Account update payload."""
    full_name: Optional[str] = Field(None, min_length=1, max_length=255)
    password: Optional[str] = Field(None, min_length=8)


class UserResponse(BaseModel):
    """Clean user details response without credentials."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: EmailStr
    full_name: str
    is_active: bool
    is_verified: bool
    is_admin: bool
    created_at: datetime
    updated_at: datetime
    profile: Optional[ProfileResponse] = None


class TokenResponse(BaseModel):
    """JWT bearer token response on successful authentication."""
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse


class TokenData(BaseModel):
    """Parsed JWT payload subject."""
    sub: Optional[str] = None
    is_admin: bool = False
