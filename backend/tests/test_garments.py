"""Garment catalog and Outfit Builder tests."""

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.garment import Garment, GarmentCategory, GenderTarget
from app.models.user import User
from app.utils.security import create_access_token, get_password_hash


@pytest.mark.asyncio
async def test_garments_and_outfits_flow(client: AsyncClient, db_session: AsyncSession):
    """Test garment listing, admin creation, and outfit layering validation."""
    # 1. Create Admin User
    admin = User(
        email="admin@test.com",
        hashed_password=get_password_hash("AdminPass123!"),
        full_name="Admin",
        is_active=True,
        is_admin=True,
    )
    db_session.add(admin)
    await db_session.flush()

    admin_token = create_access_token(str(admin.id), is_admin=True)
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # 2. Admin creates a top and a bottom garment
    top_payload = {
        "sku": "TEST-TOP-001",
        "title": "Minimalist Silk Top",
        "description": "Pure silk crepe top",
        "category": "TOP",
        "subcategory": "Blouse",
        "colors": ["Ivory"],
        "sizes": ["S", "M"],
        "material": "Silk",
        "price": 220.0,
        "currency": "USD",
        "fit_type": "regular",
        "style_tags": ["minimalist"],
        "occasion_tags": ["work"],
        "season_tags": ["all-season"],
        "gender_target": "WOMEN",
        "primary_image_url": "https://example.com/top.jpg",
    }
    create_top_resp = await client.post("/api/v1/garments", json=top_payload, headers=admin_headers)
    assert create_top_resp.status_code == 201
    top_id = create_top_resp.json()["id"]

    bottom_payload = {
        "sku": "TEST-BOT-001",
        "title": "Tailored Wool Trouser",
        "description": "Fine tropical wool trouser",
        "category": "BOTTOM",
        "subcategory": "Trousers",
        "colors": ["Black"],
        "sizes": ["30", "32"],
        "material": "Wool",
        "price": 310.0,
        "currency": "USD",
        "fit_type": "regular",
        "style_tags": ["tailored"],
        "occasion_tags": ["work"],
        "season_tags": ["all-season"],
        "gender_target": "WOMEN",
        "primary_image_url": "https://example.com/trouser.jpg",
    }
    create_bot_resp = await client.post("/api/v1/garments", json=bottom_payload, headers=admin_headers)
    assert create_bot_resp.status_code == 201
    bottom_id = create_bot_resp.json()["id"]

    # 3. Public Browse Garments with filter
    list_resp = await client.get("/api/v1/garments?category=TOP")
    assert list_resp.status_code == 200
    assert list_resp.json()["total"] == 1
    assert list_resp.json()["items"][0]["sku"] == "TEST-TOP-001"

    # 4. User Creates Outfit Look
    outfit_payload = {
        "name": "Work Capsule Monday",
        "occasion": "Office Presentation",
        "preset": "OFFICE",
        "is_favorite": True,
        "items": [
            {"garment_id": top_id, "layer": "TOP", "position_order": 0},
            {"garment_id": bottom_id, "layer": "BOTTOM", "position_order": 1},
        ],
    }
    outfit_resp = await client.post("/api/v1/outfits", json=outfit_payload, headers=admin_headers)
    assert outfit_resp.status_code == 201
    outfit_data = outfit_resp.json()
    assert outfit_data["name"] == "Work Capsule Monday"
    assert len(outfit_data["items"]) == 2

    # 5. Outfit Layering Rule Enforcement: duplicate bottom should fail
    dup_bottom_payload = {
        "garment_id": bottom_id,
        "layer": "BOTTOM",
        "position_order": 2,
    }
    dup_resp = await client.post(
        f"/api/v1/outfits/{outfit_data['id']}/items",
        json=dup_bottom_payload,
        headers=admin_headers,
    )
    assert dup_resp.status_code == 422
    assert dup_resp.json()["error"]["code"] == "DUPLICATE_BOTTOM_LAYER"
