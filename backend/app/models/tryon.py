"""TryOnJob and TryOnResult SQLAlchemy models."""

import enum
import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any, Dict, Optional
from sqlalchemy import DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base, GUID

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.media import MediaAsset
    from app.models.garment import Garment


class TryOnMode(str, enum.Enum):
    """Virtual try-on generation mode."""
    PHOTO = "PHOTO"
    THREE_D = "THREE_D"
    LIVE_CAMERA = "LIVE_CAMERA"


class TryOnStatus(str, enum.Enum):
    """State machine lifecycle for virtual try-on jobs."""
    CREATED = "CREATED"
    QUEUED = "QUEUED"
    PREPROCESSING = "PREPROCESSING"
    PROCESSING = "PROCESSING"
    POSTPROCESSING = "POSTPROCESSING"
    SUCCEEDED = "SUCCEEDED"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"


class TryOnJob(Base):
    """Virtual try-on async generation task."""

    __tablename__ = "tryon_jobs"

    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    person_media_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("media_assets.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    garment_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("garments.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    mode: Mapped[TryOnMode] = mapped_column(
        Enum(TryOnMode, native_enum=False, length=30),
        default=TryOnMode.PHOTO,
        nullable=False,
    )
    status: Mapped[TryOnStatus] = mapped_column(
        Enum(TryOnStatus, native_enum=False, length=30),
        default=TryOnStatus.CREATED,
        index=True,
        nullable=False,
    )
    priority: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    # Provider & Model Lineage
    provider_name: Mapped[str] = mapped_column(String(100), default="development", nullable=False)
    model_version: Mapped[str] = mapped_column(String(50), default="1.0.0", nullable=False)
    config_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    # Error handling & Retries
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    error_code: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    retry_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    max_retries: Mapped[int] = mapped_column(Integer, default=3, nullable=False)

    # Performance Timestamps & Diagnostics
    queued_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    processing_duration_ms: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    request_id: Mapped[Optional[str]] = mapped_column(String(64), index=True, nullable=True)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="tryon_jobs")
    person_media: Mapped["MediaAsset"] = relationship("MediaAsset", foreign_keys=[person_media_id], lazy="joined")
    garment: Mapped["Garment"] = relationship("Garment", back_populates="tryon_jobs", lazy="joined")
    result: Mapped[Optional["TryOnResult"]] = relationship(
        "TryOnResult",
        back_populates="job",
        uselist=False,
        cascade="all, delete-orphan",
        lazy="joined",
    )


class TryOnResult(Base):
    """Generated try-on outcome with quality metrics and provider metadata."""

    __tablename__ = "tryon_results"

    job_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("tryon_jobs.id", ondelete="CASCADE"),
        unique=True,
        index=True,
        nullable=False,
    )
    result_media_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("media_assets.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    quality_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    provider_metadata: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    # Relationships
    job: Mapped["TryOnJob"] = relationship("TryOnJob", back_populates="result")
    result_media: Mapped["MediaAsset"] = relationship("MediaAsset", foreign_keys=[result_media_id], lazy="joined")
