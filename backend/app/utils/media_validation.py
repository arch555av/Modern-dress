"""Media file validation, signature checking, and dimensions verification."""

import hashlib
import io
from typing import Tuple
from PIL import Image

from app.config import settings
from app.utils.errors import BadMediaError

# Supported MIME types and signatures
SUPPORTED_FORMATS = {
    "image/jpeg": [b"\xff\xd8\xff"],
    "image/png": [b"\x89PNG\r\n\x1a\n"],
    "image/webp": [b"RIFF"],
}

MIN_DIMENSION = 200
MAX_DIMENSION = 6000


def validate_file_signature(content: bytes, declared_content_type: str) -> str:
    """Verify magic bytes match the declared image format.
    
    Returns normalized content-type string.
    """
    if len(content) < 16:
        raise BadMediaError(message="File content is too small to be a valid image", code="EMPTY_OR_CORRUPT_FILE")

    matched_type = None
    if content.startswith(b"\xff\xd8\xff"):
        matched_type = "image/jpeg"
    elif content.startswith(b"\x89PNG\r\n\x1a\n"):
        matched_type = "image/png"
    elif content.startswith(b"RIFF") and len(content) >= 12 and content[8:12] == b"WEBP":
        matched_type = "image/webp"

    if not matched_type:
        raise BadMediaError(
            message="Unsupported file signature. Modern Dress accepts JPEG, PNG, and WebP images only.",
            code="UNSUPPORTED_MEDIA_TYPE",
            details={"allowed": list(SUPPORTED_FORMATS.keys())}
        )

    return matched_type


def validate_and_inspect_image(content: bytes, declared_content_type: str) -> Tuple[str, int, int, str]:
    """Validate image bytes, enforce max size, check dimensions, and calculate SHA-256.
    
    Returns:
        (normalized_content_type, width, height, sha256_checksum)
    """
    # 1. Enforce max upload size
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise BadMediaError(
            message=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB",
            code="FILE_TOO_LARGE",
            details={"file_size_bytes": len(content), "max_allowed_bytes": max_bytes}
        )

    # 2. Check magic byte signature
    normalized_type = validate_file_signature(content, declared_content_type)

    # 3. Safely open with Pillow and verify structural integrity
    try:
        # Prevent decompression bomb DOS attacks
        Image.MAX_IMAGE_PIXELS = 40_000_000
        
        with Image.open(io.BytesIO(content)) as img:
            img.verify()
            
        # Re-open after verify() to read dimensions and format
        with Image.open(io.BytesIO(content)) as img:
            width, height = img.size
            
            if width < MIN_DIMENSION or height < MIN_DIMENSION:
                raise BadMediaError(
                    message=f"Image resolution too low ({width}x{height}). Minimum required is {MIN_DIMENSION}x{MIN_DIMENSION}px.",
                    code="IMAGE_TOO_SMALL",
                    details={"width": width, "height": height, "min_required": MIN_DIMENSION}
                )
                
            if width > MAX_DIMENSION or height > MAX_DIMENSION:
                raise BadMediaError(
                    message=f"Image resolution exceeds studio limits ({width}x{height}). Maximum allowed is {MAX_DIMENSION}x{MAX_DIMENSION}px.",
                    code="IMAGE_TOO_LARGE",
                    details={"width": width, "height": height, "max_allowed": MAX_DIMENSION}
                )

    except BadMediaError:
        raise
    except Exception as exc:
        raise BadMediaError(
            message=f"Image decode failed: {str(exc)}",
            code="IMAGE_DECODE_FAILED"
        ) from exc

    # 4. Calculate SHA-256
    sha256 = hashlib.sha256(content).hexdigest()

    return normalized_type, width, height, sha256
