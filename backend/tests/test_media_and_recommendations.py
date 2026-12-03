"""Media validation and Recommendation tests."""

import io
import pytest
from httpx import AsyncClient
from PIL import Image
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.utils.media_validation import validate_and_inspect_image
from app.utils.security import create_access_token, get_password_hash


def test_media_image_validation_valid():
    """Verify that a genuine in-memory PNG/JPEG image passes validation and inspects dimensions."""
    img = Image.new("RGB", (800, 1200), color=(240, 230, 220))
    buffer = io.BytesIO()
    img.save(buffer, format="JPEG")
    content = buffer.getvalue()

    content_type, width, height, checksum = validate_and_inspect_image(content, "image/jpeg")
    assert content_type == "image/jpeg"
    assert width == 800
    assert height == 1200
    assert len(checksum) == 64


def test_media_image_validation_rejects_corrupted():
    """Verify that non-image garbage bytes fail signature check."""
    corrupted_bytes = b"NOT_AN_IMAGE_CONTENT"
    with pytest.raises(Exception):
        validate_and_inspect_image(corrupted_bytes, "image/jpeg")


@pytest.mark.asyncio
async def test_recommendations_flow(client: AsyncClient, db_session: AsyncSession):
    """Test generating styling recommendations and submitting user feedback."""
    user = User(
        email="recommendation.user@moderndress.ai",
        hashed_password=get_password_hash("UserPass123!"),
        full_name="Style Seeker",
        is_active=True,
    )
    db_session.add(user)
    await db_session.flush()

    token = create_access_token(str(user.id))
    headers = {"Authorization": f"Bearer {token}"}

    # Generate recommendations
    rec_resp = await client.get("/api/v1/recommendations?refresh=true", headers=headers)
    assert rec_resp.status_code == 200
    rec_data = rec_resp.json()
    assert rec_data["user_id"] == str(user.id)
    assert "items" in rec_data

    # Submit feedback (LIKE)
    fb_payload = {
        "target_type": "RECOMMENDATION",
        "target_id": rec_data["id"],
        "action": "LIKE",
        "comment": "Great tailored silhouettes!",
    }
    fb_resp = await client.post("/api/v1/recommendations/feedback", json=fb_payload, headers=headers)
    assert fb_resp.status_code == 201
    assert fb_resp.json()["action"] == "LIKE"
