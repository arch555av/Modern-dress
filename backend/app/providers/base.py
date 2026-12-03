"""Abstract base classes for AI provider adapters."""

from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional, Tuple


class VTONProvider(ABC):
    """Abstract interface for Virtual Try-On inference engines."""

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Name of the provider adapter."""
        pass

    @property
    @abstractmethod
    def model_version(self) -> str:
        """Underlying model architecture and checkpoint version."""
        pass

    @abstractmethod
    async def generate_tryon(
        self,
        person_image_bytes: bytes,
        garment_image_bytes: Optional[bytes],
        garment_metadata: Dict[str, Any],
        config: Dict[str, Any],
    ) -> Tuple[bytes, Dict[str, Any], float]:
        """Generate virtual try-on visual outcome.
        
        Returns:
            Tuple of:
            - output_image_bytes (PNG/JPEG)
            - provider_metadata (model info, seed, duration, inference stats)
            - quality_score (0.0 to 1.0 assessment score)
        """
        pass


class BodyAnalysisProvider(ABC):
    """Abstract interface for computer vision body analysis and pose extraction."""

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Name of the provider adapter."""
        pass

    @property
    @abstractmethod
    def model_version(self) -> str:
        """Underlying model and checkpoint version."""
        pass

    @abstractmethod
    async def analyze_body(
        self,
        image_bytes: bytes,
        analysis_type: str = "FULL",
    ) -> Dict[str, Any]:
        """Extract pose landmarks, segmentation status, and advisory fit measurements.
        
        Returns:
            Dictionary containing:
            - pose_landmarks: Dict of keypoints
            - segmentation_mask_bytes: Optional[bytes]
            - body_measurements: Dict of estimated proportions
            - image_suitability_score: float (0.0 - 1.0)
            - suitability_issues: List[str]
            - processing_duration_ms: int
        """
        pass


class RecommendationProvider(ABC):
    """Abstract interface for styling recommendation and catalog ranking engines."""

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Name of the provider adapter."""
        pass

    @property
    @abstractmethod
    def model_version(self) -> str:
        """Version of recommendation algorithm."""
        pass

    @abstractmethod
    async def rank_garments(
        self,
        user_profile: Dict[str, Any],
        garments: List[Dict[str, Any]],
        feedback_history: List[Dict[str, Any]],
        limit: int = 10,
    ) -> List[Dict[str, Any]]:
        """Score and rank candidate garments against user profile and interaction history.
        
        Returns:
            List of ranked garment dicts with 'garment_id', 'score', and 'match_reasons'.
        """
        pass
