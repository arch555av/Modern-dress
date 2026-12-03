"""Unit and integration tests for Body Analysis & Computer Vision Pipeline."""

import io
import pytest
from PIL import Image
from httpx import AsyncClient

from app.providers.body_analysis_dev import DevBodyAnalysisProvider


@pytest.mark.asyncio
async def test_body_analysis_provider_contract():
    """Verify DevBodyAnalysisProvider returns compliant MediaPipe-compatible topology."""
    adapter = DevBodyAnalysisProvider()
    
    # Create valid synthetic image in memory
    img = Image.new("RGB", (640, 800), color=(180, 160, 140))
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format="JPEG")
    image_bytes = img_byte_arr.getvalue()

    result = await adapter.analyze_body(
        image_bytes=image_bytes,
        analysis_type="FULL",
    )

    assert result["pose_landmarks"] is not None
    keypoints = result["pose_landmarks"]["keypoints"]
    assert "nose" in keypoints
    assert "left_shoulder" in keypoints
    assert "right_shoulder" in keypoints
    assert 0.0 <= result["image_suitability_score"] <= 1.0
    assert result["body_measurements"] is not None
    assert "advisory_disclaimer" in result["body_measurements"]
    assert adapter.provider_name == "development"


@pytest.mark.asyncio
async def test_body_analysis_suitability_evaluation():
    """Verify suitability flags warnings for very small or dark images."""
    adapter = DevBodyAnalysisProvider()

    # Create very low resolution image
    small_img = Image.new("RGB", (100, 100), color=(20, 20, 20))
    img_byte_arr = io.BytesIO()
    small_img.save(img_byte_arr, format="JPEG")
    image_bytes = img_byte_arr.getvalue()

    result = await adapter.analyze_body(image_bytes=image_bytes)
    assert len(result["suitability_issues"]) > 0
    assert any("resolution" in issue.lower() or "dark" in issue.lower() for issue in result["suitability_issues"])


@pytest.mark.asyncio
async def test_body_analysis_api_flow(client: AsyncClient):
    """Test authenticated body-analysis creation and retrieval endpoints."""
    # Register patron
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={"email": "cv_patron@moderndress.ai", "password": "SecurePassword123!", "full_name": "CV Patron"},
    )
    assert reg_res.status_code == 201

    # Login to acquire token
    login_res = await client.post(
        "/api/v1/auth/login",
        json={"email": "cv_patron@moderndress.ai", "password": "SecurePassword123!"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Upload test portrait image
    img = Image.new("RGB", (800, 1200), color=(220, 200, 180))
    buffer = io.BytesIO()
    img.save(buffer, format="JPEG")
    buffer.seek(0)

    upload_res = await client.post(
        "/api/v1/media/upload",
        files={"file": ("portrait.jpg", buffer.getvalue(), "image/jpeg")},
        data={"asset_type": "UPLOAD"},
        headers=headers,
    )
    assert upload_res.status_code == 201
    media_id = upload_res.json()["asset"]["id"]

    # Submit body analysis request
    analysis_res = await client.post(
        "/api/v1/body-analysis",
        json={"media_asset_id": media_id, "analysis_type": "FULL"},
        headers=headers,
    )
    assert analysis_res.status_code == 201
    analysis_data = analysis_res.json()
    assert analysis_data["media_asset_id"] == media_id
    assert analysis_data["status"] == "COMPLETED"
    assert "keypoints" in analysis_data["pose_landmarks"]
    assert analysis_data["image_suitability_score"] > 0.5
