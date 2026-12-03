"""MediaAsset SQLAlchemy model."""

import enum
import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any, Dict, Optional
from sqlalchemy import BigInteger, DateTime, Enum, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base, GUID

if TYPE_CHECKING:
    from app.models.user import User


class MediaAssetType(str, enum.Enum):
    """Types of media assets managed by the studio."""
    UPLOAD = "UPLOAD"
    GENERATED = "GENERATED"
    GARMENT = "GARMENT"


class MediaLifecycleState(str, enum.Enum):
    """Storage and retention lifecycle state."""
    ACTIVE = "ACTIVE"
    PROCESSING = "PROCESSING"
    ARCHIVED = "ARCHIVED"
    DELETED = "DELETED"


class MediaAsset(Base):
    """Media asset cataloging uploaded photos, generated try-on outputs, and garment textures."""

    __tablename__ = "media_assets"

    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="SET NULL"),
        index=True,
        nullable=True,
    )
    asset_type: Mapped[MediaAssetType] = mapped_column(
        Enum(MediaAssetType, native_enum=False, length=20),
        default=MediaAssetType.UPLOAD,
        nullable=False,
    )
    storage_key: Mapped[str] = mapped_column(String(512), unique=True, index=True, nullable=False)
    original_filename: Mapped[str] = mapped_column(String(255), nullable=False)
    content_type: Mapped[str] = mapped_column(String(100), nullable=False)
    file_size: Mapped[int] = mapped_column(BigInteger, nullable=False)
    width: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    height: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    checksum_sha256: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    lifecycle_state: Mapped[MediaLifecycleState] = mapped_column(
        Enum(MediaLifecycleState, native_enum=False, length=20),
        default=MediaLifecycleState.ACTIVE,
        nullable=False,
    )
    metadata_json: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    deleted_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    user: Mapped[Optional["User"]] = relationship("User", back_populates="media_assets")
