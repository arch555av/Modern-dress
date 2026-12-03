"""Media asset storage, validation, signed URL generation, and lifecycle service."""

import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
import aiofiles
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.media import MediaAsset, MediaAssetType, MediaLifecycleState
from app.schemas.media import MediaAssetResponse
from app.utils.errors import ForbiddenError, NotFoundError
from app.utils.media_validation import validate_and_inspect_image
from app.utils.security import generate_signed_media_token


class MediaService:
    """Manages file storage, cryptographically signed access tokens, and image assets."""

    def __init__(self, db: AsyncSession):
        self.db = db

    def generate_signed_url(self, asset: MediaAsset) -> str:
        """Construct a signed URL for secure, expiring access to a private media asset."""
        token = generate_signed_media_token(str(asset.id), settings.SIGNED_URL_EXPIRY_SECONDS)
        return f"{settings.API_V1_PREFIX}/media/{asset.id}?token={token}"

    def build_media_response(self, asset: MediaAsset) -> MediaAssetResponse:
        """Hydrate MediaAsset model into schema with signed access URL."""
        resp = MediaAssetResponse.model_validate(asset)
        resp.url = self.generate_signed_url(asset)
        return resp

    async def save_uploaded_file(
        self,
        content: bytes,
        original_filename: str,
        declared_content_type: str,
        user_id: Optional[uuid.UUID] = None,
        asset_type: MediaAssetType = MediaAssetType.UPLOAD,
    ) -> MediaAssetResponse:
        """Validate content, store safely to disk, and register MediaAsset record."""
        # 1. Full validation & inspect dimensions
        content_type, width, height, checksum = validate_and_inspect_image(
            content=content,
            declared_content_type=declared_content_type,
        )

        # 2. Determine file extension and storage path
        ext = "jpg" if "jpeg" in content_type else ("png" if "png" in content_type else "webp")
        asset_id = uuid.uuid4()
        storage_filename = f"{asset_id}.{ext}"
        storage_rel_path = f"{asset_type.value.lower()}s/{storage_filename}"

        full_storage_path = settings.media_storage_dir / storage_rel_path
        full_storage_path.parent.mkdir(parents=True, exist_ok=True)

        # 3. Write bytes to storage asynchronously
        async with aiofiles.open(full_storage_path, "wb") as f:
            await f.write(content)

        # 4. Save metadata to database
        media_asset = MediaAsset(
            id=asset_id,
            user_id=user_id,
            asset_type=asset_type,
            storage_key=storage_rel_path,
            original_filename=original_filename,
            content_type=content_type,
            file_size=len(content),
            width=width,
            height=height,
            checksum_sha256=checksum,
            lifecycle_state=MediaLifecycleState.ACTIVE,
            metadata_json={"storage_driver": "local_filesystem", "extension": ext},
        )
        self.db.add(media_asset)
        await self.db.commit()
        await self.db.refresh(media_asset)

        return self.build_media_response(media_asset)

    async def get_media_asset(self, asset_id: uuid.UUID) -> MediaAsset:
        """Retrieve media asset by ID."""
        stmt = select(MediaAsset).where(
            MediaAsset.id == asset_id,
            MediaAsset.lifecycle_state != MediaLifecycleState.DELETED,
        )
        result = await self.db.execute(stmt)
        asset = result.scalar_one_or_none()
        if not asset:
            raise NotFoundError(message="Media asset not found", code="MEDIA_NOT_FOUND")
        return asset

    def get_absolute_file_path(self, asset: MediaAsset) -> Path:
        """Resolve absolute file path for a media asset."""
        return settings.media_storage_dir / asset.storage_key

    async def delete_media_asset(self, asset_id: uuid.UUID, user_id: uuid.UUID, is_admin: bool = False) -> None:
        """Mark asset deleted and remove file from disk."""
        asset = await self.get_media_asset(asset_id)
        if not is_admin and asset.user_id != user_id:
            raise ForbiddenError(message="Not authorized to delete this media asset", code="UNAUTHORIZED_MEDIA_ACCESS")

        # Soft delete in database
        asset.lifecycle_state = MediaLifecycleState.DELETED
        asset.deleted_at = datetime.now(timezone.utc)
        await self.db.commit()

        # Delete physical file
        path = self.get_absolute_file_path(asset)
        if path.exists():
            try:
                os.remove(path)
            except OSError:
                pass
