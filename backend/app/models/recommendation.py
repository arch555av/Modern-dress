"""Recommendation and FeedbackEvent SQLAlchemy models."""

import enum
import uuid
from typing import TYPE_CHECKING, Any, Dict, List, Optional
from sqlalchemy import Boolean, Enum, ForeignKey, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base, GUID

if TYPE_CHECKING:
    from app.models.user import User


class RecommendationType(str, enum.Enum):
    """Categorization of personalized recommendations."""
    GARMENT = "GARMENT"
    OUTFIT = "OUTFIT"
    STYLE_TIP = "STYLE_TIP"
    WHAT_IF = "WHAT_IF"


class TargetType(str, enum.Enum):
    """Entities subject to user feedback."""
    GARMENT = "GARMENT"
    OUTFIT = "OUTFIT"
    TRYON_RESULT = "TRYON_RESULT"
    RECOMMENDATION = "RECOMMENDATION"


class FeedbackAction(str, enum.Enum):
    """Interaction signals from users to calibrate style recommendations."""
    LIKE = "LIKE"
    DISLIKE = "DISLIKE"
    SAVE = "SAVE"
    HIDE = "HIDE"
    TRY_ON = "TRY_ON"
    CLICK = "CLICK"


class Recommendation(Base):
    """Personalized styling suggestion generated for a user based on preferences and wardrobe history."""

    __tablename__ = "recommendations"

    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    recommendation_type: Mapped[RecommendationType] = mapped_column(
        Enum(RecommendationType, native_enum=False, length=30),
        default=RecommendationType.GARMENT,
        nullable=False,
    )
    context_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    items: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    rationale: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Provider Lineage
    provider_name: Mapped[str] = mapped_column(String(100), default="development", nullable=False)
    model_version: Mapped[str] = mapped_column(String(50), default="1.0.0", nullable=False)

    # Interaction telemetry
    was_shown: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    was_clicked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    was_saved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Relationship
    user: Mapped["User"] = relationship("User", back_populates="recommendations")


class FeedbackEvent(Base):
    """Explicit feedback signal logged for continuous preference learning."""

    __tablename__ = "feedback_events"

    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    target_type: Mapped[TargetType] = mapped_column(
        Enum(TargetType, native_enum=False, length=30),
        index=True,
        nullable=False,
    )
    target_id: Mapped[uuid.UUID] = mapped_column(GUID, index=True, nullable=False)
    action: Mapped[FeedbackAction] = mapped_column(
        Enum(FeedbackAction, native_enum=False, length=30),
        index=True,
        nullable=False,
    )
    comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationship
    user: Mapped["User"] = relationship("User", back_populates="feedback_events")
