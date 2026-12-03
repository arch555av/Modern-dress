# Modern Dress 2.0 — AI Provider Adapter Integration Guide

## 1. Overview & Provider Neutrality Principle

Modern Dress 2.0 isolates all computer vision, virtual try-on diffusion pipelines, and LLM styling integrations behind strict adapter interfaces. 

### Why Provider Decoupling Matters:
1. **Model Evolution**: VTON models (e.g., IDM-VTON, CatVTON, OOTDiffusion, AnyFit) iterate rapidly. Swapping models requires zero database schema modifications and zero frontend changes.
2. **Local Development Ergonomics**: Engineers can build, test, and run the entire product without paid third-party API keys or high-end local GPUs.
3. **Multi-Provider Fallbacks**: If a hosted provider experiences downtime or latency spikes, the system can dynamically route requests to a secondary provider.

---

## 2. Core Provider Interfaces

All adapters inherit from their corresponding abstract base class located in `app/adapters/`.

### Virtual Try-On Interface (`BaseTryOnAdapter`)

```python
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from pydantic import BaseModel
from enum import Enum

class AdapterJobStatus(str, Enum):
    QUEUED = "QUEUED"
    PROCESSING = "PROCESSING"
    SUCCEEDED = "SUCCEEDED"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"

class TryOnExecutionResult(BaseModel):
    provider_job_id: str
    status: AdapterJobStatus
    progress_percentage: int = 0
    rendered_image_url: Optional[str] = None
    inference_duration_ms: Optional[int] = None
    error_code: Optional[str] = None
    error_message: Optional[str] = None
    model_version: str
    metadata: Dict[str, Any] = {}

class BaseTryOnAdapter(ABC):
    @property
    @abstractmethod
    def provider_id(self) -> str:
        """Unique key identifying the provider (e.g. 'development', 'fal_ai', 'catvton')."""
        pass

    @property
    @abstractmethod
    def default_model_version(self) -> str:
        """Model checkpoint version used for telemetry and audit."""
        pass

    @abstractmethod
    async def create_job(
        self,
        person_media_url: str,
        garment_media_url: str,
        category: str,
        options: Dict[str, Any]
    ) -> str:
        """Dispatches an inference request to the model runtime and returns a provider job ID."""
        pass

    @abstractmethod
    async def get_job_status(self, provider_job_id: str) -> TryOnExecutionResult:
        """Polls or queries current job status from the provider."""
        pass

    @abstractmethod
    async def cancel_job(self, provider_job_id: str) -> bool:
        """Requests cancellation of an active computation."""
        pass
```

---

## 3. The Development Adapter

The `DevelopmentVTONAdapter` is the default provider (`VTON_PROVIDER=development`). It allows complete end-to-end testing without external dependencies.

### Capabilities:
- **Synthetic Processing Delay**: Simulates realistic network and GPU latency (configurable between 1.5s - 4.0s).
- **Deterministic Blending**: Uses Pillow locally to combine the person's photo with the garment cutout, preserving proper aspect ratios and providing realistic visual feedback in the UI.
- **Controlled Error Simulation**: Special test triggers allow simulating failures (e.g., passing `garment_id="sim-error-pose"` returns a `PERSON_POSE_OCCLUDED` status).
- **Progress Increments**: Transitions from `QUEUED` (0%) to `PROCESSING` (45%) to `SUCCEEDED` (100%).

---

## 4. How to Add a Production VTON Provider

Follow these 4 steps to add a new production provider (for example, Fal.ai running IDM-VTON):

### Step 1: Implement the Adapter Class
Create `backend/app/adapters/vton/fal_ai.py`:

```python
import httpx
from typing import Dict, Any
from app.adapters.vton.base import BaseTryOnAdapter, AdapterJobStatus, TryOnExecutionResult
from app.core.config import settings

class FalAiVtonAdapter(BaseTryOnAdapter):
    def __init__(self):
        self.api_key = settings.FAL_KEY
        self.base_url = "https://queue.fal.run/fal-ai/idm-vton"
        self._headers = {
            "Authorization": f"Key {self.api_key}",
            "Content-Type": "application/json"
        }

    @property
    def provider_id(self) -> str:
        return "fal_ai"

    @property
    def default_model_version(self) -> str:
        return "idm-vton-v1.0"

    async def create_job(
        self,
        person_media_url: str,
        garment_media_url: str,
        category: str,
        options: Dict[str, Any]
    ) -> str:
        payload = {
            "human_img_url": person_media_url,
            "garm_img_url": garment_media_url,
            "category": category, # "upper_body", "lower_body", "dresses"
            "seed": options.get("seed", 42),
            "guidance_scale": options.get("guidance_scale", 2.0)
        }

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(self.base_url, json=payload, headers=self._headers)
            response.raise_for_status()
            data = response.json()
            return data["request_id"]

    async def get_job_status(self, provider_job_id: str) -> TryOnExecutionResult:
        status_url = f"https://queue.fal.run/fal-ai/idm-vton/requests/{provider_job_id}/status"
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.get(status_url, headers=self._headers)
            res.raise_for_status()
            data = res.json()

            status = data.get("status")
            if status == "IN_QUEUE":
                return TryOnExecutionResult(
                    provider_job_id=provider_job_id,
                    status=AdapterJobStatus.QUEUED,
                    progress_percentage=10,
                    model_version=self.default_model_version
                )
            elif status == "IN_PROGRESS":
                return TryOnExecutionResult(
                    provider_job_id=provider_job_id,
                    status=AdapterJobStatus.PROCESSING,
                    progress_percentage=60,
                    model_version=self.default_model_version
                )
            elif status == "COMPLETED":
                # Fetch output result payload
                result_url = f"https://queue.fal.run/fal-ai/idm-vton/requests/{provider_job_id}"
                output_res = await client.get(result_url, headers=self._headers)
                output_data = output_res.json()
                rendered_url = output_data["image"]["url"]

                return TryOnExecutionResult(
                    provider_job_id=provider_job_id,
                    status=AdapterJobStatus.SUCCEEDED,
                    progress_percentage=100,
                    rendered_image_url=rendered_url,
                    model_version=self.default_model_version
                )
            else:
                return TryOnExecutionResult(
                    provider_job_id=provider_job_id,
                    status=AdapterJobStatus.FAILED,
                    error_message=data.get("error", "Unknown provider error"),
                    model_version=self.default_model_version
                )

    async def cancel_job(self, provider_job_id: str) -> bool:
        cancel_url = f"https://queue.fal.run/fal-ai/idm-vton/requests/{provider_job_id}/cancel"
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.post(cancel_url, headers=self._headers)
            return res.status_code == 200
```

### Step 2: Register in Provider Factory
In `backend/app/adapters/factory.py`:

```python
from app.adapters.vton.base import BaseTryOnAdapter
from app.adapters.vton.development import DevelopmentVTONAdapter
from app.adapters.vton.fal_ai import FalAiVtonAdapter

def get_vton_adapter(provider_name: str) -> BaseTryOnAdapter:
    registry = {
        "development": DevelopmentVTONAdapter,
        "fal_ai": FalAiVtonAdapter,
    }
    adapter_cls = registry.get(provider_name.lower())
    if not adapter_cls:
        raise ValueError(f"Unsupported VTON provider: {provider_name}")
    return adapter_cls()
```

### Step 3: Configure Environment
In `.env`:
```env
VTON_PROVIDER=fal_ai
FAL_KEY=your_fal_api_key_here
```

---

## 5. Body Analysis Adapter Architecture

The `BaseBodyAnalysisAdapter` interface parses uploaded person photos and extracts geometric constraints:

```python
class BodyAnalysisResult(BaseModel):
    is_valid_pose: bool
    confidence_score: float
    landmarks: Dict[str, Dict[str, float]] # e.g. {"left_shoulder": {"x": 0.42, "y": 0.31, "visibility": 0.98}}
    estimated_body_type: str              # "hourglass", "rectangle", "inverted_triangle", etc.
    segmentation_mask_url: Optional[str]
    warnings: list[str] = []
```

### Supported Providers:
- **`development`**: Generates synthetic 33-point pose landmarks with realistic human posture bounds.
- **`mediapipe`**: Runs lightweight on-device or containerized pose and selfie segmentation.
- **`densepose`**: Advanced UV coordinate mapping for 3D body estimation.

---

## 6. Testing Providers

Run the adapter contract test suite to verify compliance with interface specifications:

```bash
# Run provider unit tests with mock payloads
pytest tests/unit/adapters/

# Run live provider smoke test (requires valid API key in .env)
RUN_LIVE_PROVIDER_TESTS=true pytest tests/integration/test_fal_ai_adapter.py
```
