async def test_login_wrong_password_returns_401(client_anon):
    r = await client_anon.post("/api/auth/login", json={"password": "salah"})
    assert r.status_code == 401


async def test_protected_route_requires_session(client_anon):
    assert (await client_anon.get("/api/siswa")).status_code == 401


async def test_login_then_access(client_anon):
    r = await client_anon.post("/api/auth/login", json={"password": "rahasia"})
    assert r.status_code == 204
    assert (await client_anon.get("/api/siswa")).status_code == 200


async def test_open_mode_when_password_unset(client_open):
    assert (await client_open.get("/api/siswa")).status_code == 200


async def test_me_reports_authentication_state(client_anon):
    assert (await client_anon.get("/api/auth/me")).json() == {"authenticated": False}
    await client_anon.post("/api/auth/login", json={"password": "rahasia"})
    assert (await client_anon.get("/api/auth/me")).json() == {"authenticated": True}


async def test_changing_password_invalidates_existing_session(client_anon):
    from app.config import settings

    r = await client_anon.post("/api/auth/login", json={"password": "rahasia"})
    assert r.status_code == 204
    assert (await client_anon.get("/api/siswa")).status_code == 200
    settings.app_password = "password-baru"
    assert (await client_anon.get("/api/siswa")).status_code == 401
    assert (await client_anon.get("/api/auth/me")).json() == {"authenticated": False}


async def test_cors_blocks_lan_origin_and_allows_localhost(client_anon):
    r_lan = await client_anon.options(
        "/api/siswa",
        headers={
            "Origin": "http://192.168.1.99:3000",
            "Access-Control-Request-Method": "DELETE",
        },
    )
    assert "access-control-allow-origin" not in r_lan.headers

    r_local = await client_anon.options(
        "/api/siswa",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "DELETE",
        },
    )
    assert r_local.headers.get("access-control-allow-origin") == "http://localhost:3000"
