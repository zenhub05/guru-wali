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
