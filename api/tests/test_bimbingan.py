from tests.conftest import make_bimbingan, make_siswa

BASE = {
    "tanggal": "2026-10-20",
    "jenis": "Pendampingan Akademik",
    "catatan": "Nilai turun",
    "tindak_lanjut": "Remedial",
    "status": "Perlu Perhatian",
}


async def test_create_defaults_to_active_period(client):
    sid = await make_siswa(client)
    r = await client.post("/api/bimbingan", json={**BASE, "siswa_id": sid})
    assert r.status_code == 201
    periode = (await client.get("/api/pengaturan/periode")).json()
    assert r.json()["tahun_ajaran"] == periode["tahun_ajaran"]
    assert r.json()["semester"] == periode["semester"]
    assert r.json()["nama_siswa"].startswith("Siswa ")


async def test_blank_catatan_rejected(client):
    sid = await make_siswa(client)
    r = await client.post("/api/bimbingan", json={**BASE, "siswa_id": sid, "catatan": "   "})
    assert r.status_code == 422


async def test_blank_tindak_lanjut_rejected(client):
    sid = await make_siswa(client)
    r = await client.post("/api/bimbingan", json={**BASE, "siswa_id": sid, "tindak_lanjut": ""})
    assert r.status_code == 422


async def test_invalid_jenis_rejected(client):
    sid = await make_siswa(client)
    r = await client.post("/api/bimbingan", json={**BASE, "siswa_id": sid, "jenis": "Konseling"})
    assert r.status_code == 422


async def test_invalid_status_rejected(client):
    sid = await make_siswa(client)
    r = await client.post("/api/bimbingan", json={**BASE, "siswa_id": sid, "status": "Buruk"})
    assert r.status_code == 422


async def test_unknown_siswa_returns_404(client):
    r = await client.post("/api/bimbingan", json={**BASE, "siswa_id": 9999})
    assert r.status_code == 404


async def test_filter_by_period_keeps_old_records(client):
    sid = await make_siswa(client)
    await client.put(
        "/api/pengaturan/periode", json={"tahun_ajaran": "2025/2026", "semester": "Genap"}
    )
    await make_bimbingan(client, sid, tanggal="2026-03-01")
    await client.put(
        "/api/pengaturan/periode", json={"tahun_ajaran": "2026/2027", "semester": "Ganjil"}
    )
    assert (await client.get("/api/bimbingan")).json()["total"] == 1
    r = await client.get("/api/bimbingan", params={"tahun_ajaran": "2025/2026"})
    assert r.json()["total"] == 1
    r = await client.get("/api/bimbingan", params={"tahun_ajaran": "2026/2027"})
    assert r.json()["total"] == 0


async def test_date_range_is_inclusive(client):
    sid = await make_siswa(client)
    await make_bimbingan(client, sid, tanggal="2026-10-20")
    r = await client.get("/api/bimbingan", params={"dari": "2026-10-20", "sampai": "2026-10-20"})
    assert r.json()["total"] == 1


async def test_filter_by_kelas_status_jenis(client):
    a = await make_siswa(client, kelas="XI RPL 1")
    b = await make_siswa(client, kelas="XI RPL 2")
    await make_bimbingan(client, a, status="Baik")
    await make_bimbingan(client, b, status="Butuh Bantuan", jenis="Pembentukan Karakter")
    assert (await client.get("/api/bimbingan", params={"kelas": "XI RPL 2"})).json()["total"] == 1
    assert (await client.get("/api/bimbingan", params={"status": "Baik"})).json()["total"] == 1
    r = await client.get("/api/bimbingan", params={"jenis": "Pembentukan Karakter"})
    assert r.json()["items"][0]["siswa_id"] == b


async def test_list_newest_first(client):
    sid = await make_siswa(client)
    await make_bimbingan(client, sid, tanggal="2026-09-01")
    await make_bimbingan(client, sid, tanggal="2026-10-01")
    items = (await client.get("/api/bimbingan")).json()["items"]
    assert [i["tanggal"] for i in items] == ["2026-10-01", "2026-09-01"]


async def test_patch_and_delete(client):
    sid = await make_siswa(client)
    bid = (await make_bimbingan(client, sid))["id"]
    r = await client.patch(f"/api/bimbingan/{bid}", json={"status": "Butuh Bantuan"})
    assert r.json()["status"] == "Butuh Bantuan"
    r = await client.patch(f"/api/bimbingan/{bid}", json={"catatan": " "})
    assert r.status_code == 422
    assert (await client.delete(f"/api/bimbingan/{bid}")).status_code == 204
    assert (await client.get("/api/bimbingan")).json()["total"] == 0


async def test_siswa_timeline_endpoint(client):
    sid = await make_siswa(client)
    other = await make_siswa(client)
    await make_bimbingan(client, sid, tanggal="2026-09-01")
    await make_bimbingan(client, sid, tanggal="2026-10-01")
    await make_bimbingan(client, other)
    items = (await client.get(f"/api/siswa/{sid}/bimbingan")).json()
    assert [i["tanggal"] for i in items] == ["2026-10-01", "2026-09-01"]


async def test_status_terakhir_follows_latest_date(client):
    sid = await make_siswa(client)
    await make_bimbingan(client, sid, status="Butuh Bantuan", tanggal="2026-10-01")
    await make_bimbingan(client, sid, status="Baik", tanggal="2026-09-01")
    item = (await client.get(f"/api/siswa/{sid}")).json()
    assert item["status_terakhir"] == "Butuh Bantuan"
    assert item["jumlah_bimbingan"] == 2


async def test_soft_deleted_siswa_excluded_from_bimbingan_list_and_create(client):
    sid = await make_siswa(client)
    await make_bimbingan(client, sid)
    assert (await client.delete(f"/api/siswa/{sid}")).status_code == 204
    assert (await client.get("/api/bimbingan")).json()["total"] == 0
    assert (await client.post("/api/bimbingan", json={**BASE, "siswa_id": sid})).status_code == 404
