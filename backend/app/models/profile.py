"""UserProfile SQLAlchemy model."""

import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Float, ForeignKey, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base, GUID

if TYPE_CHECKING:
    from app.models.user import User


class UserProfile(Base):
    """User style preferences, fit profile, and privacy consent records."""

    __tablename__ = "user_profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        index=True,
        nullable=False,
    )
    bio: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    gender: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    age_range: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    # Preferences stored as JSON arrays
    preferred_styles: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    preferred_occasions: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    preferred_colors: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)

    # Physical / Fit attributes (explicitly optional, user-defined)
    body_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    height_cm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    weight_kg: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    fit_preference: Mapped[str] = mapped_column(String(50), default="regular", nullable=False)

    # Budget boundaries
    budget_range_min: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    budget_range_max: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    # Status & Privacy
    onboarding_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    privacy_consent: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    consent_version: Mapped[str] = mapped_column(String(20), default="1.0", nullable=False)
    consent_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationship
    user: Mapped["User"] = relationship("User", back_populates="profile")
