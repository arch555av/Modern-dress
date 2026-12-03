"""Garment and GarmentAttribute SQLAlchemy models."""

import enum
import uuid
from typing import TYPE_CHECKING, Any, Dict, List, Optional
from sqlalchemy import Boolean, Enum, Float, ForeignKey, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base, GUID

if TYPE_CHECKING:
    from app.models.tryon import TryOnJob
    from app.models.outfit import OutfitItem


class GarmentCategory(str, enum.Enum):
    """Garment primary fashion categories."""
    TOP = "TOP"
    BOTTOM = "BOTTOM"
    DRESS = "DRESS"
    OUTERWEAR = "OUTERWEAR"
    FOOTWEAR = "FOOTWEAR"
    ACCESSORY = "ACCESSORY"
    BAG = "BAG"
    EYEWEAR = "EYEWEAR"
    JEWELRY = "JEWELRY"
    HAT = "HAT"


class GenderTarget(str, enum.Enum):
    """Garment target demographic."""
    WOMEN = "WOMEN"
    MEN = "MEN"
    UNISEX = "UNISEX"


class Garment(Base):
    """Fashion catalog item representing garments and wearable accessories."""

    __tablename__ = "garments"

    sku: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[GarmentCategory] = mapped_column(
        Enum(GarmentCategory, native_enum=False, length=30),
        index=True,
        nullable=False,
    )
    subcategory: Mapped[str] = mapped_column(String(100), index=True, nullable=False)

    # Fashion specifications
    colors: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    sizes: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    material: Mapped[str] = mapped_column(String(255), nullable=False)
    pattern: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    # Pricing
    price: Mapped[float] = mapped_column(Float, nullable=False)
    currency: Mapped[str] = mapped_column(String(10), default="USD", nullable=False)

    # Style and Fit
    silhouette: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    fit_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    style_tags: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    occasion_tags: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    season_tags: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    gender_target: Mapped[GenderTarget] = mapped_column(
        Enum(GenderTarget, native_enum=False, length=20),
        default=GenderTarget.UNISEX,
        nullable=False,
    )

    # Merchandising & Studio flags
    is_available: Mapped[bool] = mapped_column(Boolean, default=True, index=True, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, index=True, nullable=False)

    # Visual Assets
    primary_image_url: Mapped[str] = mapped_column(String(512), nullable=False)
    image_urls: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    tryon_compatible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    garment_asset_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)

    # Relationships
    attributes: Mapped[List["GarmentAttribute"]] = relationship(
        "GarmentAttribute",
        back_populates="garment",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    outfit_items: Mapped[List["OutfitItem"]] = relationship(
        "OutfitItem",
        back_populates="garment",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    tryon_jobs: Mapped[List["TryOnJob"]] = relationship(
        "TryOnJob",
        back_populates="garment",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class GarmentAttribute(Base):
    """Key-value attribute metadata for deep search and AI context grounding."""

    __tablename__ = "garment_attributes"

    garment_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("garments.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    attribute_name: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    attribute_value: Mapped[str] = mapped_column(String(255), nullable=False)

    # Relationship
    garment: Mapped["Garment"] = relationship("Garment", back_populates="attributes")
