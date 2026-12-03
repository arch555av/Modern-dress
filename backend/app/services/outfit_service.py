"""Outfit builder, layering validation, and look curation service."""

import uuid
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.garment import Garment, GarmentCategory
from app.models.outfit import Outfit, OutfitItem, OutfitLayer, OutfitPreset
from app.schemas.outfit import OutfitCreate, OutfitItemAdd, OutfitItemResponse, OutfitResponse, OutfitUpdate
from app.services.garment_service import GarmentService
from app.services.media_service import MediaService
from app.utils.errors import ConflictError, ForbiddenError, NotFoundError, ValidationError


class OutfitService:
    """Manages outfit looks, composition layering rules, and wardrobe styling."""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.garment_service = GarmentService(db)
        self.media_service = MediaService(db)

    def _validate_layer_compatibility(self, current_items: List[OutfitItem], new_layer: OutfitLayer, new_garment: Garment) -> None:
        """Enforce deterministic layering and fashion compatibility rules."""
        is_dress = new_garment.category == GarmentCategory.DRESS

        for item in current_items:
            # Rule 1: A Dress is an all-in-one outfit base. Cannot combine Dress with separate Bottom
            if is_dress and item.layer in (OutfitLayer.BOTTOM, OutfitLayer.TOP):
                raise ValidationError(
                    message=f"Cannot add a one-piece dress with an existing {item.layer.value} in the same look.",
                    code="INCOMPATIBLE_OUTFIT_LAYERS",
                )
            if item.garment and item.garment.category == GarmentCategory.DRESS and new_layer in (OutfitLayer.BOTTOM, OutfitLayer.TOP):
                raise ValidationError(
                    message="Outfit already contains a full dress. Only Outerwear, Footwear, or Accessories can be added.",
                    code="INCOMPATIBLE_OUTFIT_LAYERS",
                )

            # Rule 2: Cannot stack multiple non-outerwear bottoms
            if new_layer == OutfitLayer.BOTTOM and item.layer == OutfitLayer.BOTTOM:
                raise ValidationError(
                    message="Outfit already has lower-body garments assigned.",
                    code="DUPLICATE_BOTTOM_LAYER",
                )

            # Rule 3: Single footwear per outfit
            if new_layer == OutfitLayer.FOOTWEAR and item.layer == OutfitLayer.FOOTWEAR:
                raise ValidationError(
                    message="Outfit already has footwear assigned.",
                    code="DUPLICATE_FOOTWEAR_LAYER",
                )

    async def get_outfit_by_id(self, outfit_id: uuid.UUID) -> Outfit:
        """Retrieve outfit entity with items and garments loaded."""
        stmt = (
            select(Outfit)
            .options(
                selectinload(Outfit.items).selectinload(OutfitItem.garment),
                selectinload(Outfit.preview_media),
            )
            .where(Outfit.id == outfit_id)
        )
        result = await self.db.execute(stmt)
        outfit = result.scalar_one_or_none()
        if not outfit:
            raise NotFoundError(message="Outfit not found", code="OUTFIT_NOT_FOUND")
        return outfit

    async def get_outfit_response(self, outfit_id: uuid.UUID, user_id: uuid.UUID) -> OutfitResponse:
        """Fetch outfit with signed preview URLs verifying authorization."""
        outfit = await self.get_outfit_by_id(outfit_id)
        if outfit.user_id != user_id:
            raise ForbiddenError(message="Not authorized to access this outfit", code="FORBIDDEN")

        resp = OutfitResponse.model_validate(outfit)
        if outfit.preview_media:
            resp.preview_media = self.media_service.build_media_response(outfit.preview_media)
        return resp

    async def list_user_outfits(self, user_id: uuid.UUID, is_favorite: Optional[bool] = None) -> List[OutfitResponse]:
        """List member outfits, optionally filtered by favorite flag."""
        query = (
            select(Outfit)
            .options(
                selectinload(Outfit.items).selectinload(OutfitItem.garment),
                selectinload(Outfit.preview_media),
            )
            .where(Outfit.user_id == user_id)
            .order_by(Outfit.created_at.desc())
        )
        if is_favorite is not None:
            query = query.where(Outfit.is_favorite == is_favorite)

        result = await self.db.execute(query)
        outfits = result.scalars().all()
        return [OutfitResponse.model_validate(o) for o in outfits]

    async def create_outfit(self, payload: OutfitCreate, user_id: uuid.UUID) -> OutfitResponse:
        """Create a new look and assign items checking compatibility."""
        outfit = Outfit(
            user_id=user_id,
            name=payload.name.strip(),
            occasion=payload.occasion,
            preset=payload.preset,
            preview_media_id=payload.preview_media_id,
            is_favorite=payload.is_favorite,
            notes=payload.notes,
        )
        self.db.add(outfit)
        await self.db.flush()

        current_items: List[OutfitItem] = []
        for idx, item_data in enumerate(payload.items):
            garment = await self.garment_service.get_garment_by_id(item_data.garment_id)
            self._validate_layer_compatibility(current_items, item_data.layer, garment)

            item = OutfitItem(
                outfit_id=outfit.id,
                garment_id=garment.id,
                layer=item_data.layer,
                position_order=item_data.position_order or idx,
                is_locked=item_data.is_locked,
            )
            self.db.add(item)
            current_items.append(item)

        await self.db.commit()
        return await self.get_outfit_response(outfit.id, user_id)

    async def add_item_to_outfit(self, outfit_id: uuid.UUID, item_data: OutfitItemAdd, user_id: uuid.UUID) -> OutfitResponse:
        """Add a garment layer to an existing look."""
        outfit = await self.get_outfit_by_id(outfit_id)
        if outfit.user_id != user_id:
            raise ForbiddenError(message="Not authorized to edit this outfit", code="FORBIDDEN")

        garment = await self.garment_service.get_garment_by_id(item_data.garment_id)
        self._validate_layer_compatibility(outfit.items, item_data.layer, garment)

        item = OutfitItem(
            outfit_id=outfit.id,
            garment_id=garment.id,
            layer=item_data.layer,
            position_order=item_data.position_order or len(outfit.items),
            is_locked=item_data.is_locked,
        )
        self.db.add(item)
        await self.db.commit()
        return await self.get_outfit_response(outfit.id, user_id)

    async def remove_item_from_outfit(self, outfit_id: uuid.UUID, item_id: uuid.UUID, user_id: uuid.UUID) -> OutfitResponse:
        """Remove a garment layer from an outfit."""
        outfit = await self.get_outfit_by_id(outfit_id)
        if outfit.user_id != user_id:
            raise ForbiddenError(message="Not authorized to edit this outfit", code="FORBIDDEN")

        stmt = select(OutfitItem).where(OutfitItem.id == item_id, OutfitItem.outfit_id == outfit_id)
        result = await self.db.execute(stmt)
        item = result.scalar_one_or_none()
        if not item:
            raise NotFoundError(message="Item not found in outfit", code="ITEM_NOT_FOUND")

        await self.db.delete(item)
        await self.db.commit()
        return await self.get_outfit_response(outfit.id, user_id)

    async def update_outfit(self, outfit_id: uuid.UUID, payload: OutfitUpdate, user_id: uuid.UUID) -> OutfitResponse:
        """Update outfit attributes."""
        outfit = await self.get_outfit_by_id(outfit_id)
        if outfit.user_id != user_id:
            raise ForbiddenError(message="Not authorized to update this outfit", code="FORBIDDEN")

        update_data = payload.model_dump(exclude_unset=True)
        for key, val in update_data.items():
            setattr(outfit, key, val)

        await self.db.commit()
        return await self.get_outfit_response(outfit.id, user_id)

    async def delete_outfit(self, outfit_id: uuid.UUID, user_id: uuid.UUID) -> None:
        """Delete an outfit look."""
        outfit = await self.get_outfit_by_id(outfit_id)
        if outfit.user_id != user_id:
            raise ForbiddenError(message="Not authorized to delete this outfit", code="FORBIDDEN")

        await self.db.delete(outfit)
        await self.db.commit()
