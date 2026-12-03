"""Provider adapters registration and factory."""

from app.config import settings
from app.providers.base import (
    BodyAnalysisProvider,
    RecommendationProvider,
    VTONProvider,
)
from app.providers.body_analysis_dev import DevBodyAnalysisProvider
from app.providers.recommendation_dev import DevRecommendationProvider
from app.providers.vton_dev import DevVTONProvider


def get_vton_provider() -> VTONProvider:
    """Factory retrieving the configured Virtual Try-On adapter."""
    provider_name = settings.VTON_PROVIDER.lower()
    if provider_name == "development":
        return DevVTONProvider()
    # In production, additional adapters (e.g. OOTDiffusion, FASHN, Kling) can be registered here
    return DevVTONProvider()


def get_body_analysis_provider() -> BodyAnalysisProvider:
    """Factory retrieving the configured Body Analysis adapter."""
    provider_name = settings.BODY_ANALYSIS_PROVIDER.lower()
    if provider_name == "development":
        return DevBodyAnalysisProvider()
    return DevBodyAnalysisProvider()


def get_recommendation_provider() -> RecommendationProvider:
    """Factory retrieving the configured Recommendation adapter."""
    provider_name = settings.RECOMMENDATION_PROVIDER.lower()
    if provider_name == "development":
        return DevRecommendationProvider()
    return DevRecommendationProvider()


__all__ = [
    "VTONProvider",
    "BodyAnalysisProvider",
    "RecommendationProvider",
    "DevVTONProvider",
    "DevBodyAnalysisProvider",
    "DevRecommendationProvider",
    "get_vton_provider",
    "get_body_analysis_provider",
    "get_recommendation_provider",
]
