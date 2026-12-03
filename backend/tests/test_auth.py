"""Authentication and User Profile integration tests."""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient):
    """Test public health inspection endpoint."""
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ("ok", "degraded")
    assert "version" in data


@pytest.mark.asyncio
async def test_user_registration_and_login(client: AsyncClient):
    """Verify signup, JWT issue, and authenticated profile access."""
    # 1. Register
    reg_payload = {
        "email": "couture.test@moderndress.ai",
        "password": "SecurePassword123!",
        "full_name": "Elena Rostova",
    }
    reg_resp = await client.post("/api/v1/auth/register", json=reg_payload)
    assert reg_resp.status_code == 201
    user_data = reg_resp.json()
    assert user_data["email"] == "couture.test@moderndress.ai"
    assert user_data["full_name"] == "Elena Rostova"

    # 2. Duplicate registration should return 409 Conflict
    dup_resp = await client.post("/api/v1/auth/register", json=reg_payload)
    assert dup_resp.status_code == 409
    assert dup_resp.json()["error"]["code"] == "EMAIL_ALREADY_REGISTERED"

    # 3. Login
    login_resp = await client.post(
        "/api/v1/auth/login",
        json={"email": "couture.test@moderndress.ai", "password": "SecurePassword123!"},
    )
    assert login_resp.status_code == 200
    token_data = login_resp.json()
    assert "access_token" in token_data
    token = token_data["access_token"]

    # 4. Access /auth/me
    headers = {"Authorization": f"Bearer {token}"}
    me_resp = await client.get("/api/v1/auth/me", headers=headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "couture.test@moderndress.ai"

    # 5. Update Style Preferences
    pref_payload = {
        "preferred_styles": ["minimalist", "quiet luxury"],
        "preferred_occasions": ["cocktail", "work"],
        "preferred_colors": ["Obsidian Black", "Ivory"],
        "fit_preference": "relaxed",
        "budget_range_min": 150.0,
        "budget_range_max": 800.0,
    }
    pref_resp = await client.put("/api/v1/users/preferences", json=pref_payload, headers=headers)
    assert pref_resp.status_code == 200
    p_data = pref_resp.json()
    assert p_data["fit_preference"] == "relaxed"
    assert "quiet luxury" in p_data["preferred_styles"]
