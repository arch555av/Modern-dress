"""API routers registration and aggregation."""

from fastapi import APIRouter

from app.api.admin import router as admin_router
from app.api.auth import router as auth_router
from app.api.body_analysis import router as body_analysis_router
from app.api.garments import router as garments_router
from app.api.media import router as media_router
from app.api.outfits import router as outfits_router
from app.api.recommendations import router as recommendations_router
from app.api.tryon import router as tryon_router
from app.api.users import router as users_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(media_router)
api_router.include_router(garments_router)
api_router.include_router(body_analysis_router)
api_router.include_router(tryon_router)
api_router.include_router(outfits_router)
api_router.include_router(recommendations_router)
api_router.include_router(admin_router)

__all__ = ["api_router"]
