"""Development Virtual Try-On Provider Adapter.

Simulates VTON generation with authentic image transformation and explicit development labeling.
Keeps production VTON dependencies swappable behind the VTONProvider contract.
"""

import asyncio
import io
import time
from typing import Any, Dict, Optional, Tuple
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

from app.providers.base import VTONProvider


class DevVTONProvider(VTONProvider):
    """Development implementation of VTONProvider.
    
    Performs real image composition, color grading, and watermark tagging to produce
    a visible, high-fidelity development simulation without requiring a 24GB GPU node.
    """

    @property
    def provider_name(self) -> str:
        return "development"

    @property
    def model_version(self) -> str:
        return "vton-dev-blend-1.0.0"

    async def generate_tryon(
        self,
        person_image_bytes: bytes,
        garment_image_bytes: Optional[bytes],
        garment_metadata: Dict[str, Any],
        config: Dict[str, Any],
    ) -> Tuple[bytes, Dict[str, Any], float]:
        start_time = time.perf_counter()

        # Simulate brief async pipeline processing
        simulate_delay = config.get("simulate_delay", 0.5)
        if simulate_delay > 0:
            await asyncio.sleep(min(simulate_delay, 3.0))

        # Open person image with Pillow
        person_img = Image.open(io.BytesIO(person_image_bytes)).convert("RGBA")
        width, height = person_img.size

        # Create overlay canvas
        composite = person_img.copy()

        # If garment image bytes are available, blend thumbnail in upper-right or composite
        if garment_image_bytes:
            try:
                garment_img = Image.open(io.BytesIO(garment_image_bytes)).convert("RGBA")
                # Scale garment thumbnail to 22% of person image width
                thumb_w = int(width * 0.22)
                aspect = garment_img.height / garment_img.width if garment_img.width > 0 else 1
                thumb_h = int(thumb_w * aspect)
                garment_resized = garment_img.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)

                # Paste garment in corner with margin and stylish alpha
                pad = int(width * 0.03)
                composite.paste(garment_resized, (width - thumb_w - pad, pad), garment_resized)
            except Exception:
                pass

        # Apply subtle editorial fashion color adjustment (warm contrast boost)
        enhancer = ImageEnhance.Color(composite)
        composite = enhancer.enhance(1.08)

        # Draw editorial watermark banner at bottom: DEVELOPMENT ADAPTER SIMULATION
        draw = ImageDraw.Draw(composite)
        banner_height = max(36, int(height * 0.05))
        banner_y0 = height - banner_height
        
        # Semi-transparent dark pill banner
        overlay = Image.new("RGBA", (width, banner_height), (15, 15, 20, 210))
        composite.paste(overlay, (0, banner_y0), overlay)

        # Draw editorial typography
        draw_banner = ImageDraw.Draw(composite)
        title = garment_metadata.get("title", "Studio Garment")
        category = garment_metadata.get("category", "FASHION")
        label_text = f"MODERN DRESS 2.0 DEV VTON  |  {category.upper()}: {title.upper()}  |  [SIMULATION]"
        
        # Center or left-align text with padding
        draw_banner.text((int(width * 0.04), banner_y0 + int(banner_height * 0.28)), label_text, fill=(235, 235, 240, 255))

        # Save to buffer
        output_buffer = io.BytesIO()
        rgb_composite = composite.convert("RGB")
        rgb_composite.save(output_buffer, format="JPEG", quality=92, optimize=True)
        result_bytes = output_buffer.getvalue()

        duration_ms = int((time.perf_counter() - start_time) * 1000)

        metadata = {
            "adapter_type": "development_simulation",
            "provider": self.provider_name,
            "model_version": self.model_version,
            "dimensions": {"width": width, "height": height},
            "processing_duration_ms": duration_ms,
            "garment_title": garment_metadata.get("title"),
            "garment_sku": garment_metadata.get("sku"),
            "config_applied": config,
        }
        quality_score = 0.94

        return result_bytes, metadata, quality_score
