from tests.conftest import make_siswa

BASE = {
    "tanggal": "2026-10-21",
    "waktu": "09:30",
    "fokus": "Pengembangan Keterampilan",
    "topik": "Teamwork",
    "tindak_lanjut": "Tugas kelompok",
    "durasi_menit": 45,
}


async def test_create_jurnal_with_kelompok(client):
    r = await client.post("/api/jurnal", json={**BASE, "kelompok": "XI RPL 1"})
    assert r.status_code == 201
    body = r.json()
    assert body["nama_siswa"] is None
    assert body["kelompok"] == "XI RPL 1"
    assert body["waktu"] == "09:30:00"
    periode = (await client.get("/api/pengaturan/periode")).json()
    assert body["tahun_ajaran"] == periode["tahun_ajaran"]


async def test_create_jurnal_for_siswa(client):
    sid = await make_siswa(client, nama="Ana")
    r = await client.post("/api/jurnal", json={**BASE, "siswa_id": sid})
    assert r.status_code == 201
    assert r.json()["nama_siswa"] == "Ana"


async def test_requires_siswa_or_kelompok(client):
    r = await client.post("/api/jurnal", json=BASE)
    assert r.status_code == 422


async def test_rejects_negative_duration(client):
    r = await client.post("/api/jurnal", json={**BASE, "kelompok": "A", "durasi_menit": -5})
    assert r.status_code == 422


async def test_rejects_invalid_fokus(client):
    r = await client.post("/api/jurnal", json={**BASE, "kelompok": "A", "fokus": "Lain"})
    assert r.status_code == 422


async def test_unknown_siswa_returns_404(client):
    r = await client.post("/api/jurnal", json={**BASE, "siswa_id": 9999})
    assert r.status_code == 404


async def test_filter_by_month(client):
    await client.post("/api/jurnal", json={**BASE, "kelompok": "A", "tanggal": "2026-09-01"})
    assert (await client.get("/api/jurnal", params={"bulan": "2026-09"})).json()["total"] == 1
    assert (await client.get("/api/jurnal", params={"bulan": "2026-10"})).json()["total"] == 0


async def test_bad_month_format_rejected(client):
    assert (await client.get("/api/jurnal", params={"bulan": "09-2026"})).status_code == 422


async def test_filter_by_period(client):
    await client.post(
        "/api/jurnal",
        json={**BASE, "kelompok": "A", "tahun_ajaran": "2025/2026", "semester": "Genap"},
    )
    r = await client.get("/api/jurnal", params={"tahun_ajaran": "2025/2026", "semester": "Genap"})
    assert r.json()["total"] == 1
    r = await client.get("/api/jurnal", params={"tahun_ajaran": "2026/2027"})
    assert r.json()["total"] == 0


async def test_patch_and_delete(client):
    jid = (await client.post("/api/jurnal", json={**BASE, "kelompok": "A"})).json()["id"]
    r = await client.patch(f"/api/jurnal/{jid}", json={"durasi_menit": 60})
    assert r.json()["durasi_menit"] == 60
    assert (await client.patch(f"/api/jurnal/{jid}", json={"topik": "  "})).status_code == 422
    assert (await client.delete(f"/api/jurnal/{jid}")).status_code == 204
    assert (await client.get("/api/jurnal")).json()["total"] == 0


def test_month_range_handles_december():
    from datetime import date

    from app.routers.jurnal import month_range

    assert month_range("2026-12") == (date(2026, 12, 1), date(2027, 1, 1))
    assert month_range("2026-01") == (date(2026, 1, 1), date(2026, 2, 1))


async def test_patch_switches_siswa_and_kelompok_and_rejects_both_null(client):
    sid = await make_siswa(client, nama="Ana")
    jid = (await client.post("/api/jurnal", json={**BASE, "siswa_id": sid})).json()["id"]

    r1 = await client.patch(f"/api/jurnal/{jid}", json={"siswa_id": None, "kelompok": "XI RPL 1"})
    assert r1.status_code == 200
    assert r1.json()["siswa_id"] is None
    assert r1.json()["nama_siswa"] is None
    assert r1.json()["kelompok"] == "XI RPL 1"

    r2 = await client.patch(f"/api/jurnal/{jid}", json={"siswa_id": sid, "kelompok": None})
    assert r2.status_code == 200
    assert r2.json()["siswa_id"] == sid
    assert r2.json()["kelompok"] is None

    r3 = await client.patch(f"/api/jurnal/{jid}", json={"siswa_id": None, "kelompok": None})
    assert r3.status_code == 422
