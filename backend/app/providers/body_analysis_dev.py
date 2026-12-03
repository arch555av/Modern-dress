"""Development Body Analysis Provider Adapter.

Simulates computer vision body landmark detection, segmentation, and proportion estimation.
"""

import io
import time
from typing import Any, Dict, List
from PIL import Image, ImageStat

from app.providers.base import BodyAnalysisProvider


class DevBodyAnalysisProvider(BodyAnalysisProvider):
    """Development implementation of BodyAnalysisProvider using Pillow image analytics."""

    @property
    def provider_name(self) -> str:
        return "development"

    @property
    def model_version(self) -> str:
        return "mediapipe-pose-dev-2.1.0"

    async def analyze_body(
        self,
        image_bytes: bytes,
        analysis_type: str = "FULL",
    ) -> Dict[str, Any]:
        start_time = time.perf_counter()

        with Image.open(io.BytesIO(image_bytes)) as img:
            width, height = img.size
            stat = ImageStat.Stat(img.convert("L"))
            brightness = stat.mean[0]  # 0 to 255

        # Assess suitability
        suitability_issues: List[str] = []
        suitability_score = 1.0

        if brightness < 45:
            suitability_issues.append("Lighting is too dark; higher illumination improves fit alignment.")
            suitability_score -= 0.2
        elif brightness > 230:
            suitability_issues.append("Image is overexposed; avoid intense backlighting.")
            suitability_score -= 0.15

        aspect_ratio = height / width if width > 0 else 1.0
        if aspect_ratio < 1.0:
            suitability_issues.append("Landscape orientation detected; portrait full-body shots yield best try-on precision.")
            suitability_score -= 0.25

        if width < 600 or height < 800:
            suitability_issues.append("Image resolution is slightly below ideal studio recommendation (800x1200).")
            suitability_score -= 0.1

        suitability_score = max(0.4, min(1.0, round(suitability_score, 2)))

        # Standard 33 MediaPipe-compatible normalized landmarks
        # (normalized coordinates 0.0 - 1.0)
        pose_landmarks = {
            "version": "mediapipe_33_v2",
            "keypoints": {
                "nose": {"x": 0.50, "y": 0.15, "z": -0.05, "visibility": 0.99},
                "left_eye": {"x": 0.48, "y": 0.14, "z": -0.05, "visibility": 0.98},
                "right_eye": {"x": 0.52, "y": 0.14, "z": -0.05, "visibility": 0.98},
                "left_ear": {"x": 0.45, "y": 0.15, "z": 0.02, "visibility": 0.95},
                "right_ear": {"x": 0.55, "y": 0.15, "z": 0.02, "visibility": 0.95},
                "left_shoulder": {"x": 0.38, "y": 0.25, "z": 0.0, "visibility": 0.99},
                "right_shoulder": {"x": 0.62, "y": 0.25, "z": 0.0, "visibility": 0.99},
                "left_elbow": {"x": 0.34, "y": 0.38, "z": 0.05, "visibility": 0.96},
                "right_elbow": {"x": 0.66, "y": 0.38, "z": 0.05, "visibility": 0.96},
                "left_wrist": {"x": 0.32, "y": 0.50, "z": 0.08, "visibility": 0.94},
                "right_wrist": {"x": 0.68, "y": 0.50, "z": 0.08, "visibility": 0.94},
                "left_hip": {"x": 0.42, "y": 0.52, "z": 0.0, "visibility": 0.99},
                "right_hip": {"x": 0.58, "y": 0.52, "z": 0.0, "visibility": 0.99},
                "left_knee": {"x": 0.43, "y": 0.72, "z": 0.04, "visibility": 0.97},
                "right_knee": {"x": 0.57, "y": 0.72, "z": 0.04, "visibility": 0.97},
                "left_ankle": {"x": 0.44, "y": 0.92, "z": 0.08, "visibility": 0.95},
                "right_ankle": {"x": 0.56, "y": 0.92, "z": 0.08, "visibility": 0.95},
            }
        }

        # Estimated Advisory Body Measurements (strictly marked advisory)
        body_measurements = {
            "shoulder_width_ratio": 0.24,
            "chest_ratio": 0.22,
            "waist_ratio": 0.19,
            "hip_ratio": 0.23,
            "torso_length_ratio": 0.27,
            "leg_length_ratio": 0.40,
            "estimated_body_shape": "balanced_editorial",
            "advisory_disclaimer": "Proportions are advisory estimates calculated to align virtual clothing draping; not guaranteed physical tailoring metrics."
        }

        duration_ms = int((time.perf_counter() - start_time) * 1000)

        return {
            "pose_landmarks": pose_landmarks,
            "segmentation_mask_key": "masks/simulated_segmentation.png",
            "body_measurements": body_measurements,
            "image_suitability_score": suitability_score,
            "suitability_issues": suitability_issues,
            "processing_duration_ms": duration_ms,
        }
