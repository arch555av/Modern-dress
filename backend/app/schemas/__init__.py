"""Pydantic schemas export package."""

from app.schemas.common import (
    ErrorDetail,
    ErrorResponse,
    HealthResponse,
    PaginatedResponse,
    RequestIdHeader,
)
from app.schemas.user import (
    TokenData,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserResponse,
    UserUpdate,
)
from app.schemas.profile import (
    ProfileCreate,
    ProfileResponse,
    ProfileUpdate,
    StylePreferences,
)
from app.schemas.media import (
    MediaAssetResponse,
    MediaUploadResponse,
)
from app.schemas.garment import (
    GarmentAttributeSchema,
    GarmentCreate,
    GarmentFilter,
    GarmentListResponse,
    GarmentResponse,
    GarmentUpdate,
)
from app.schemas.body_analysis import (
    BodyAnalysisCreate,
    BodyAnalysisResponse,
)
from app.schemas.tryon import (
    JobStatusResponse,
    TryOnJobCreate,
    TryOnJobResponse,
    TryOnResultResponse,
)
from app.schemas.outfit import (
    OutfitCreate,
    OutfitItemAdd,
    OutfitItemResponse,
    OutfitResponse,
    OutfitUpdate,
)
from app.schemas.recommendation import (
    FeedbackCreate,
    FeedbackResponse,
    RecommendationItem,
    RecommendationResponse,
)

__all__ = [
    "ErrorDetail",
    "ErrorResponse",
    "HealthResponse",
    "PaginatedResponse",
    "RequestIdHeader",
    "TokenData",
    "TokenResponse",
    "UserCreate",
    "UserLogin",
    "UserResponse",
    "UserUpdate",
    "ProfileCreate",
    "ProfileResponse",
    "ProfileUpdate",
    "StylePreferences",
    "MediaAssetResponse",
    "MediaUploadResponse",
    "GarmentAttributeSchema",
    "GarmentCreate",
    "GarmentFilter",
    "GarmentListResponse",
    "GarmentResponse",
    "GarmentUpdate",
    "BodyAnalysisCreate",
    "BodyAnalysisResponse",
    "JobStatusResponse",
    "TryOnJobCreate",
    "TryOnJobResponse",
    "TryOnResultResponse",
    "OutfitCreate",
    "OutfitItemAdd",
    "OutfitItemResponse",
    "OutfitResponse",
    "OutfitUpdate",
    "FeedbackCreate",
    "FeedbackResponse",
    "RecommendationItem",
    "RecommendationResponse",
]
