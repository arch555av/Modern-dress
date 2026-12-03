"""Pydantic v2 schemas for User Profiles and Preferences."""

import uuid
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class StylePreferences(BaseModel):
    """Explicit style choices configured by member."""
    preferred_styles: List[str] = Field(default_factory=list, description="Styles: minimalist, streetwear, classic, etc.")
    preferred_occasions: List[str] = Field(default_factory=list, description="Occasions: work, casual, party, formal, etc.")
    preferred_colors: List[str] = Field(default_factory=list, description="Preferred palette colors")
    fit_preference: str = Field(default="regular", description="Fit cut: slim, regular, or relaxed")
    budget_range_min: Optional[float] = Field(None, ge=0)
    budget_range_max: Optional[float] = Field(None, ge=0)


class ProfileCreate(BaseModel):
    """Initial profile setup during onboarding."""
    bio: Optional[str] = None
    gender: Optional[str] = None
    age_range: Optional[str] = None
    preferred_styles: List[str] = Field(default_factory=list)
    preferred_occasions: List[str] = Field(default_factory=list)
    preferred_colors: List[str] = Field(default_factory=list)
    body_type: Optional[str] = None
    height_cm: Optional[float] = Field(None, ge=50, le=250)
    weight_kg: Optional[float] = Field(None, ge=20, le=300)
    fit_preference: str = Field(default="regular")
    budget_range_min: Optional[float] = Field(None, ge=0)
    budget_range_max: Optional[float] = Field(None, ge=0)
    privacy_consent: bool = Field(default=False)
    consent_version: str = Field(default="1.0")


class ProfileUpdate(BaseModel):
    """Partial update schema for user profile."""
    bio: Optional[str] = None
    gender: Optional[str] = None
    age_range: Optional[str] = None
    preferred_styles: Optional[List[str]] = None
    preferred_occasions: Optional[List[str]] = None
    preferred_colors: Optional[List[str]] = None
    body_type: Optional[str] = None
    height_cm: Optional[float] = Field(None, ge=50, le=250)
    weight_kg: Optional[float] = Field(None, ge=20, le=300)
    fit_preference: Optional[str] = None
    budget_range_min: Optional[float] = Field(None, ge=0)
    budget_range_max: Optional[float] = Field(None, ge=0)
    onboarding_completed: Optional[bool] = None
    privacy_consent: Optional[bool] = None


class ProfileResponse(BaseModel):
    """Profile details response."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    bio: Optional[str] = None
    gender: Optional[str] = None
    age_range: Optional[str] = None
    preferred_styles: List[str]
    preferred_occasions: List[str]
    preferred_colors: List[str]
    body_type: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    fit_preference: str
    budget_range_min: Optional[float] = None
    budget_range_max: Optional[float] = None
    onboarding_completed: bool
    privacy_consent: bool
    consent_version: str
    consent_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
