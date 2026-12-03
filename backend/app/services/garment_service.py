"""Garment catalog search, filtering, and administration service."""

import uuid
from typing import List, Optional
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.garment import Garment, GarmentAttribute, GarmentCategory, GenderTarget
from app.schemas.garment import (
    GarmentCreate,
    GarmentFilter,
    GarmentListResponse,
    GarmentResponse,
    GarmentUpdate,
)
from app.utils.errors import ConflictError, NotFoundError
from app.utils.pagination import paginate


class GarmentService:
    """Manages the studio fashion catalog, search filters, and inventory."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_garment_by_id(self, garment_id: uuid.UUID) -> Garment:
        """Fetch garment by ID including its attributes."""
        stmt = select(Garment).options(selectinload(Garment.attributes)).where(Garment.id == garment_id)
        result = await self.db.execute(stmt)
        garment = result.scalar_one_or_none()
        if not garment:
            raise NotFoundError(message="Garment not found in catalog", code="GARMENT_NOT_FOUND")
        return garment

    async def list_garments(self, filters: GarmentFilter) -> GarmentListResponse:
        """Search and filter catalog garments with pagination."""
        query = select(Garment).options(selectinload(Garment.attributes)).where(Garment.is_available.is_(True))

        if filters.category:
            query = query.where(Garment.category == filters.category)
        if filters.subcategory:
            query = query.where(Garment.subcategory.ilike(f"%{filters.subcategory}%"))
        if filters.gender_target:
            query = query.where(
                or_(
                    Garment.gender_target == filters.gender_target,
                    Garment.gender_target == GenderTarget.UNISEX,
                )
            )
        if filters.min_price is not None:
            query = query.where(Garment.price >= filters.min_price)
        if filters.max_price is not None:
            query = query.where(Garment.price <= filters.max_price)
        if filters.is_featured is not None:
            query = query.where(Garment.is_featured == filters.is_featured)
        if filters.search:
            search_term = f"%{filters.search.strip()}%"
            query = query.where(
                or_(
                    Garment.title.ilike(search_term),
                    Garment.description.ilike(search_term),
                    Garment.material.ilike(search_term),
                )
            )

        # Count total items matching criteria
        count_stmt = select(func.count()).select_from(query.subquery())
        total = (await self.db.execute(count_stmt)).scalar() or 0

        # Apply ordering and pagination
        offset = (filters.page - 1) * filters.page_size
        query = query.order_by(Garment.created_at.desc()).offset(offset).limit(filters.page_size)
        result = await self.db.execute(query)
        garments = result.scalars().all()

        items = [GarmentResponse.model_validate(g) for g in garments]
        return paginate(items=items, total=total, page=filters.page, size=filters.page_size)

    async def get_featured(self, limit: int = 12) -> List[GarmentResponse]:
        """Retrieve editor-curated featured garments."""
        stmt = (
            select(Garment)
            .options(selectinload(Garment.attributes))
            .where(Garment.is_available.is_(True), Garment.is_featured.is_(True))
            .order_by(Garment.created_at.desc())
            .limit(limit)
        )
        result = await self.db.execute(stmt)
        garments = result.scalars().all()
        return [GarmentResponse.model_validate(g) for g in garments]

    async def create_garment(self, payload: GarmentCreate) -> GarmentResponse:
        """Create a new catalog item with SKU uniqueness check."""
        stmt = select(Garment).where(Garment.sku == payload.sku.strip())
        existing = (await self.db.execute(stmt)).scalar_one_or_none()
        if existing:
            raise ConflictError(message=f"Garment with SKU '{payload.sku}' already exists", code="SKU_CONFLICT")

        garment = Garment(
            sku=payload.sku.strip(),
            title=payload.title.strip(),
            description=payload.description.strip(),
            category=payload.category,
            subcategory=payload.subcategory.strip(),
            colors=payload.colors,
            sizes=payload.sizes,
            material=payload.material.strip(),
            pattern=payload.pattern,
            price=payload.price,
            currency=payload.currency,
            silhouette=payload.silhouette,
            fit_type=payload.fit_type,
            style_tags=payload.style_tags,
            occasion_tags=payload.occasion_tags,
            season_tags=payload.season_tags,
            gender_target=payload.gender_target,
            is_available=payload.is_available,
            is_featured=payload.is_featured,
            primary_image_url=payload.primary_image_url,
            image_urls=payload.image_urls,
            tryon_compatible=payload.tryon_compatible,
            garment_asset_url=payload.garment_asset_url,
        )
        self.db.add(garment)
        await self.db.flush()

        # Add attributes
        for attr in payload.attributes:
            attribute_item = GarmentAttribute(
                garment_id=garment.id,
                attribute_name=attr.attribute_name,
                attribute_value=attr.attribute_value,
            )
            self.db.add(attribute_item)

        await self.db.commit()
        await self.db.refresh(garment)
        return GarmentResponse.model_validate(garment)

    async def update_garment(self, garment_id: uuid.UUID, payload: GarmentUpdate) -> GarmentResponse:
        """Update garment fields."""
        garment = await self.get_garment_by_id(garment_id)
        update_data = payload.model_dump(exclude_unset=True)
        for key, val in update_data.items():
            setattr(garment, key, val)

        await self.db.commit()
        await self.db.refresh(garment)
        return GarmentResponse.model_validate(garment)

    async def delete_garment(self, garment_id: uuid.UUID) -> None:
        """Delete garment from catalog."""
        garment = await self.get_garment_by_id(garment_id)
        await self.db.delete(garment)
        await self.db.commit()
