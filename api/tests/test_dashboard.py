from datetime import date

from tests.conftest import make_bimbingan, make_siswa


async def test_counts_and_distributions(client):
    sid = await make_siswa(client)
    await make_bimbingan(client, sid, status="Butuh Bantuan", tanggal="2026-10-01")
    await make_bimbingan(client, sid, status="Baik", tanggal="2026-10-02")
    d = (await client.get("/api/dashboard")).json()
    assert d["total_siswa"] == 1
    assert d["total_bimbingan"] == 2
    assert d["butuh_bantuan"] == 0  # status TERAKHIR = Baik
    assert d["status_dist"] == {"Baik": 1, "Perlu Perhatian": 0, "Butuh Bantuan": 1}
    assert d["jenis_dist"]["Pendampingan Akademik"] == 2
    assert d["jenis_dist"]["Pembentukan Karakter"] == 0


async def test_unbimbing_student_counted(client):
    await make_siswa(client)
    d = (await client.get("/api/dashboard")).json()
    assert d["belum_dibimbing"] == 1
    assert d["total_bimbingan"] == 0


async def test_kelas_filter(client):
    a = await make_siswa(client, kelas="XI RPL 1")
    await make_siswa(client, kelas="XI RPL 2")
    await make_bimbingan(client, a, tanggal="2026-10-01")
    d = (await client.get("/api/dashboard", params={"kelas": "XI RPL 1"})).json()
    assert d["total_siswa"] == 1
    assert d["belum_dibimbing"] == 0


async def test_period_filter_scopes_counts(client):
    sid = await make_siswa(client)
    await make_bimbingan(client, sid, tanggal="2026-03-01", tahun_ajaran="2025/2026", semester="Genap")
    await make_bimbingan(client, sid, tanggal="2026-10-01", tahun_ajaran="2026/2027", semester="Ganjil")
    d = (await client.get("/api/dashboard", params={"tahun_ajaran": "2025/2026", "semester": "Genap"})).json()
    assert d["total_bimbingan"] == 1
    assert (await client.get("/api/dashboard")).json()["total_bimbingan"] == 2


async def test_tren_has_twelve_months_ending_now(client):
    sid = await make_siswa(client)
    today = date.today()
    await make_bimbingan(client, sid, tanggal=today.isoformat())
    tren = (await client.get("/api/dashboard")).json()["tren_bulanan"]
    assert len(tren) == 12
    assert tren[-1] == {"bulan": today.strftime("%Y-%m"), "jumlah": 1}
    assert [t["bulan"] for t in tren] == sorted(t["bulan"] for t in tren)


async def test_perlu_perhatian_ranks_butuh_bantuan_first_then_oldest(client):
    a = await make_siswa(client, nama="Ani")
    b = await make_siswa(client, nama="Budi")
    c = await make_siswa(client, nama="Citra")
    ok = await make_siswa(client, nama="Dodi")
    await make_bimbingan(client, a, status="Perlu Perhatian", tanggal="2026-09-01")
    await make_bimbingan(client, b, status="Butuh Bantuan", tanggal="2026-10-05")
    await make_bimbingan(client, c, status="Butuh Bantuan", tanggal="2026-08-01")
    await make_bimbingan(client, ok, status="Baik", tanggal="2026-10-01")
    rows = (await client.get("/api/dashboard")).json()["perlu_perhatian"]
    assert [r["nama"] for r in rows] == ["Citra", "Budi", "Ani"]
    assert rows[0]["status_terakhir"] == "Butuh Bantuan"
    assert rows[0]["tanggal_terakhir"] == "2026-08-01"


async def test_terakhir_dibimbing_newest_first_max_five(client):
    for i in range(7):
        sid = await make_siswa(client, nama=f"S{i}")
        await make_bimbingan(client, sid, tanggal=f"2026-10-0{i + 1}")
    rows = (await client.get("/api/dashboard")).json()["terakhir_dibimbing"]
    assert len(rows) == 5
    assert rows[0]["nama"] == "S6" and rows[0]["tanggal"] == "2026-10-07"


async def test_inactive_students_excluded(client):
    sid = await make_siswa(client)
    await make_bimbingan(client, sid)
    await client.delete(f"/api/siswa/{sid}")  # soft delete (ada bimbingan)
    assert (await client.get("/api/dashboard")).json()["total_siswa"] == 0


def test_last_12_months_wraps_year():
    from app.routers.dashboard import last_12_months

    months = last_12_months(date(2026, 3, 15))
    assert months[0] == "2025-04" and months[-1] == "2026-03" and len(months) == 12


async def test_siswa_status_dist_and_terakhir_bimbingan_id(client):
    sid = await make_siswa(client)
    await make_siswa(client)
    await make_bimbingan(client, sid, status="Butuh Bantuan", tanggal="2026-10-01")
    await make_bimbingan(client, sid, status="Baik", tanggal="2026-10-02")
    d = (await client.get("/api/dashboard")).json()
    assert d["status_dist"] == {"Baik": 1, "Perlu Perhatian": 0, "Butuh Bantuan": 1}
    assert d["siswa_status_dist"] == {"Baik": 1, "Perlu Perhatian": 0, "Butuh Bantuan": 0}
    assert len(d["terakhir_dibimbing"]) == 2
    assert d["terakhir_dibimbing"][0]["bimbingan_id"] != d["terakhir_dibimbing"][1]["bimbingan_id"]
