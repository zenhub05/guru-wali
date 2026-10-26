async def test_create_and_list(client):
    await client.post("/api/siswa", json={"nis": "001", "nama": "Ana", "kelas": "XI RPL 1"})
    body = (await client.get("/api/siswa")).json()
    assert body["total"] == 1 and body["items"][0]["nama"] == "Ana"


async def test_search_is_case_insensitive_and_handles_non_ascii(client):
    await client.post(
        "/api/siswa",
        json={"nis": "002", "nama": "Muhammad Fadhil Ma'ruf", "kelas": "XI RPL 2"},
    )
    assert (await client.get("/api/siswa", params={"q": "fadhil"})).json()["total"] == 1
    assert (await client.get("/api/siswa", params={"q": "MA'RUF"})).json()["total"] == 1


async def test_search_matches_nis_prefix(client):
    await client.post("/api/siswa", json={"nis": "20231", "nama": "Budi", "kelas": "XI RPL 1"})
    assert (await client.get("/api/siswa", params={"q": "2023"})).json()["total"] == 1


async def test_filter_kelas(client):
    await client.post("/api/siswa", json={"nis": "1", "nama": "A", "kelas": "XI RPL 1"})
    await client.post("/api/siswa", json={"nis": "2", "nama": "B", "kelas": "XI RPL 2"})
    r = await client.get("/api/siswa", params={"kelas": "XI RPL 2"})
    assert [i["nama"] for i in r.json()["items"]] == ["B"]


async def test_duplicate_nis_returns_409(client):
    await client.post("/api/siswa", json={"nis": "003", "nama": "A", "kelas": "XI RPL 1"})
    r = await client.post("/api/siswa", json={"nis": "003", "nama": "B", "kelas": "XI RPL 1"})
    assert r.status_code == 409


async def test_blank_nama_rejected(client):
    r = await client.post("/api/siswa", json={"nis": "009", "nama": "  ", "kelas": "XI RPL 1"})
    assert r.status_code == 422


async def test_status_terakhir_is_none_without_bimbingan(client):
    await client.post("/api/siswa", json={"nis": "004", "nama": "C", "kelas": "XI RPL 1"})
    item = (await client.get("/api/siswa")).json()["items"][0]
    assert item["status_terakhir"] is None and item["jumlah_bimbingan"] == 0


async def test_get_patch_delete(client):
    sid = (
        await client.post("/api/siswa", json={"nis": "005", "nama": "D", "kelas": "XI RPL 1"})
    ).json()["id"]
    assert (await client.get(f"/api/siswa/{sid}")).json()["nama"] == "D"
    r = await client.patch(f"/api/siswa/{sid}", json={"kelas": "XI RPL 2"})
    assert r.json()["kelas"] == "XI RPL 2"
    assert (await client.delete(f"/api/siswa/{sid}")).status_code == 204
    assert (await client.get(f"/api/siswa/{sid}")).status_code == 404


async def test_get_missing_returns_404(client):
    assert (await client.get("/api/siswa/9999")).status_code == 404
