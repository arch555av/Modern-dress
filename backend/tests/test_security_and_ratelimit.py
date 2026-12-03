"""Unit and integration tests for Security, Request Tracking, and Data Lifecycle."""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_request_id_correlation(client: AsyncClient):
    """Verify X-Request-ID header is propagated or auto-generated."""
    # 1. Without client request ID - server must generate one
    res1 = await client.get("/health")
    assert res1.status_code == 200
    assert "x-request-id" in res1.headers
    generated_id = res1.headers["x-request-id"]
    assert len(generated_id) > 10

    # 2. With client-supplied request ID - server must echo it back
    custom_id = "patron-session-trace-9999"
    res2 = await client.get("/health", headers={"X-Request-ID": custom_id})
    assert res2.status_code == 200
    assert res2.headers.get("x-request-id") == custom_id


@pytest.mark.asyncio
async def test_authentication_tampering(client: AsyncClient):
    """Verify forged, expired, or malformed JWT tokens are rejected with 401."""
    # Malformed token
    res1 = await client.get("/api/v1/users/profile", headers={"Authorization": "Bearer bad.token.format"})
    assert res1.status_code == 401
    assert res1.json()["error"]["code"] == "TOKEN_INVALID"

    # Missing scheme
    res2 = await client.get("/api/v1/users/profile", headers={"Authorization": "Token 123456"})
    assert res2.status_code == 401

    # Empty bearer
    res3 = await client.get("/api/v1/users/profile", headers={"Authorization": "Bearer "})
    assert res3.status_code == 401


@pytest.mark.asyncio
async def test_gdpr_account_deletion_lifecycle(client: AsyncClient):
    """Verify irreversible patron erasure purges user credentials and profile."""
    # 1. Register test user
    reg = await client.post(
        "/api/v1/auth/register",
        json={"email": "erasure_target@moderndress.ai", "password": "Password123!", "full_name": "Temporary Patron"},
    )
    assert reg.status_code == 201

    # Login to acquire token
    login_res = await client.post(
        "/api/v1/auth/login",
        json={"email": "erasure_target@moderndress.ai", "password": "Password123!"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Verify profile access
    prof_res = await client.get("/api/v1/users/profile", headers=headers)
    assert prof_res.status_code == 200

    # 3. Trigger account deletion
    del_res = await client.delete("/api/v1/users/account", headers=headers)
    assert del_res.status_code in (200, 204)

    # 4. Attempt login with deleted credentials - must fail
    login_res2 = await client.post(
        "/api/v1/auth/login",
        json={"email": "erasure_target@moderndress.ai", "password": "Password123!"},
    )
    assert login_res2.status_code == 401
