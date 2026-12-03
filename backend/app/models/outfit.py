"""Outfit and OutfitItem SQLAlchemy models."""

import enum
import uuid
from datetime import datetime, timezone
from typing import TYPE_CHECKING, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base, GUID

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.media import MediaAsset
    from app.models.garment import Garment


class OutfitPreset(str, enum.Enum):
    """Occasion and styling presets."""
    EVERYDAY = "EVERYDAY"
    OFFICE = "OFFICE"
    FORMAL = "FORMAL"
    EVENING = "EVENING"
    CASUAL = "CASUAL"
    TRAVEL = "TRAVEL"
    PARTY = "PARTY"
    CUSTOM = "CUSTOM"


class OutfitLayer(str, enum.Enum):
    """Fashion layering classification to validate outfit composition rules."""
    TOP = "TOP"
    MID_LAYER = "MID_LAYER"
    OUTERWEAR = "OUTERWEAR"
    BOTTOM = "BOTTOM"
    FOOTWEAR = "FOOTWEAR"
    ACCESSORY = "ACCESSORY"
    BAG = "BAG"
    EYEWEAR = "EYEWEAR"
    JEWELRY = "JEWELRY"
    HAT = "HAT"


class Outfit(Base):
    """User curated outfit look composed of multiple layered garments."""

    __tablename__ = "outfits"

    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    occasion: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    preset: Mapped[OutfitPreset] = mapped_column(
        Enum(OutfitPreset, native_enum=False, length=30),
        default=OutfitPreset.CUSTOM,
        nullable=False,
    )
    preview_media_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID,
        ForeignKey("media_assets.id", ondelete="SET NULL"),
        nullable=True,
    )
    is_favorite: Mapped[bool] = mapped_column(Boolean, default=False, index=True, nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="outfits")
    preview_media: Mapped[Optional["MediaAsset"]] = relationship("MediaAsset", foreign_keys=[preview_media_id], lazy="joined")
    items: Mapped[List["OutfitItem"]] = relationship(
        "OutfitItem",
        back_populates="outfit",
        cascade="all, delete-orphan",
        order_by="OutfitItem.position_order",
        lazy="selectin",
    )


class OutfitItem(Base):
    """Garment assignment to an outfit with explicit layer positioning."""

    __tablename__ = "outfit_items"

    outfit_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("outfits.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    garment_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("garments.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    layer: Mapped[OutfitLayer] = mapped_column(
        Enum(OutfitLayer, native_enum=False, length=30),
        nullable=False,
    )
    position_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_locked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    added_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    outfit: Mapped["Outfit"] = relationship("Outfit", back_populates="items")
    garment: Mapped["Garment"] = relationship("Garment", back_populates="outfit_items", lazy="joined")
