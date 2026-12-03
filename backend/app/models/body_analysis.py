"""BodyAnalysis SQLAlchemy model."""

import enum
import uuid
from typing import TYPE_CHECKING, Any, Dict, List, Optional
from sqlalchemy import Enum, Float, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base, GUID

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.media import MediaAsset


class AnalysisType(str, enum.Enum):
    """Scope of body computer vision analysis."""
    POSE = "POSE"
    SEGMENTATION = "SEGMENTATION"
    FULL = "FULL"


class AnalysisStatus(str, enum.Enum):
    """Status lifecycle of analysis jobs."""
    PENDING = "PENDING"
    PROCESSING = "PROCESSING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class BodyAnalysis(Base):
    """Body pose, segmentation, and proportion estimation results from uploaded photos."""

    __tablename__ = "body_analyses"

    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    media_asset_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("media_assets.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    analysis_type: Mapped[AnalysisType] = mapped_column(
        Enum(AnalysisType, native_enum=False, length=30),
        default=AnalysisType.FULL,
        nullable=False,
    )
    status: Mapped[AnalysisStatus] = mapped_column(
        Enum(AnalysisStatus, native_enum=False, length=30),
        default=AnalysisStatus.PENDING,
        index=True,
        nullable=False,
    )

    # Computer Vision Extraction
    pose_landmarks: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    segmentation_mask_key: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    body_measurements: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)

    # Suitability & Quality Checks
    image_suitability_score: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    suitability_issues: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)

    # Model Execution Metadata
    provider_name: Mapped[str] = mapped_column(String(100), default="development", nullable=False)
    model_version: Mapped[str] = mapped_column(String(50), default="1.0.0", nullable=False)
    processing_duration_ms: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="body_analyses")
    media_asset: Mapped["MediaAsset"] = relationship("MediaAsset", lazy="joined")
