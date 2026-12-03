"""User SQLAlchemy model."""

from typing import TYPE_CHECKING, List, Optional
from sqlalchemy import Boolean, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.profile import UserProfile
    from app.models.media import MediaAsset
    from app.models.tryon import TryOnJob
    from app.models.outfit import Outfit
    from app.models.recommendation import Recommendation, FeedbackEvent
    from app.models.body_analysis import BodyAnalysis


class User(Base):
    """User account entity representing registered platform members and studio admins."""

    __tablename__ = "users"

    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_admin: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Relationships
    profile: Mapped[Optional["UserProfile"]] = relationship(
        "UserProfile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    media_assets: Mapped[List["MediaAsset"]] = relationship(
        "MediaAsset",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    tryon_jobs: Mapped[List["TryOnJob"]] = relationship(
        "TryOnJob",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    outfits: Mapped[List["Outfit"]] = relationship(
        "Outfit",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    recommendations: Mapped[List["Recommendation"]] = relationship(
        "Recommendation",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    feedback_events: Mapped[List["FeedbackEvent"]] = relationship(
        "FeedbackEvent",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    body_analyses: Mapped[List["BodyAnalysis"]] = relationship(
        "BodyAnalysis",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
