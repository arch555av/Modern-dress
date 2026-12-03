"""Media upload, download streaming, and asset management endpoints."""

import uuid
from typing import Annotated, Optional
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db, get_optional_user
from app.models.media import MediaAssetType
from app.models.user import User
from app.schemas.media import MediaAssetResponse, MediaUploadResponse
from app.services.media_service import MediaService
from app.utils.errors import ForbiddenError, UnauthorizedError
from app.utils.security import verify_signed_media_token

router = APIRouter(prefix="/media", tags=["Media & Assets"])


@router.post("/upload", response_model=MediaUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_media(
    file: Annotated[UploadFile, File(...)],
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MediaUploadResponse:
    """Upload a private user photo for body analysis and virtual try-on."""
    content = await file.read()
    service = MediaService(db)
    asset_resp = await service.save_uploaded_file(
        content=content,
        original_filename=file.filename or "upload.jpg",
        declared_content_type=file.content_type or "image/jpeg",
        user_id=current_user.id,
        asset_type=MediaAssetType.UPLOAD,
    )
    return MediaUploadResponse(asset=asset_resp)


@router.get("/{asset_id}")
async def get_media_file(
    asset_id: uuid.UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
    token: Optional[str] = Query(None, description="Signed access token"),
    current_user: Annotated[Optional[User], Depends(get_optional_user)] = None,
) -> FileResponse:
    """Stream media file content with signed token verification or session authorization."""
    service = MediaService(db)
    asset = await service.get_media_asset(asset_id)

    # Check permission: valid signed token OR authenticated owner/admin
    token_valid = token and verify_signed_media_token(str(asset_id), token)
    user_authorized = current_user and (current_user.is_admin or asset.user_id == current_user.id or asset.user_id is None)

    if not token_valid and not user_authorized:
        raise ForbiddenError(message="Invalid or expired media token", code="MEDIA_ACCESS_DENIED")

    file_path = service.get_absolute_file_path(asset)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File content not found on disk")

    return FileResponse(
        path=file_path,
        media_type=asset.content_type,
        filename=asset.original_filename,
    )


@router.delete("/{asset_id}", status_code=status.HTTP_200_OK)
async def delete_media(
    asset_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict:
    """Delete a user media asset and permanently scrub stored file content."""
    service = MediaService(db)
    await service.delete_media_asset(asset_id, current_user.id, is_admin=current_user.is_admin)
    return {"status": "ok", "message": "Media asset deleted successfully"}
