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


async def test_delete_siswa_with_jurnal_soft_deletes(client):
    sid = (
        await client.post("/api/siswa", json={"nis": "801", "nama": "Rani", "kelas": "XI RPL 1"})
    ).json()["id"]
    jr = await client.post(
        "/api/jurnal",
        json={
            "tanggal": "2026-10-20",
            "waktu": "08:00",
            "siswa_id": sid,
            "fokus": "Pendampingan Akademik",
            "topik": "Diskusi",
            "tindak_lanjut": "Pantau",
            "durasi_menit": 30,
        },
    )
    assert jr.status_code == 201
    assert (await client.delete(f"/api/siswa/{sid}")).status_code == 204
    assert (await client.get("/api/siswa")).json()["total"] == 0
    jlist = (await client.get("/api/jurnal")).json()
    assert jlist["total"] == 1
    assert jlist["items"][0]["nama_siswa"] == "Rani"


async def test_recreate_soft_deleted_nis_reactivates(client):
    sid = (
        await client.post("/api/siswa", json={"nis": "802", "nama": "Lama", "kelas": "X RPL 1"})
    ).json()["id"]
    await client.post(
        "/api/bimbingan",
        json={
            "siswa_id": sid,
            "tanggal": "2026-10-01",
            "jenis": "Pendampingan Akademik",
            "catatan": "c",
            "tindak_lanjut": "t",
            "status": "Baik",
        },
    )
    assert (await client.delete(f"/api/siswa/{sid}")).status_code == 204
    r = await client.post("/api/siswa", json={"nis": "802", "nama": "Baru", "kelas": "XI RPL 1"})
    assert r.status_code == 201
    body = r.json()
    assert body["id"] == sid
    assert body["aktif"] is True
    assert body["nama"] == "Baru"
    assert body["jumlah_bimbingan"] == 1


async def test_siswa_out_includes_tanggal_terakhir(client):
    sid = (
        await client.post("/api/siswa", json={"nis": "803", "nama": "Dina", "kelas": "XI RPL 1"})
    ).json()["id"]
    assert (await client.get("/api/siswa")).json()["items"][0]["tanggal_terakhir"] is None
    await client.post(
        "/api/bimbingan",
        json={
            "siswa_id": sid,
            "tanggal": "2026-10-12",
            "jenis": "Pendampingan Akademik",
            "catatan": "c",
            "tindak_lanjut": "t",
            "status": "Baik",
        },
    )
    assert (await client.get("/api/siswa")).json()["items"][0]["tanggal_terakhir"] == "2026-10-12"
    assert (await client.get(f"/api/siswa/{sid}")).json()["tanggal_terakhir"] == "2026-10-12"


async def test_overlong_nis_returns_422(client):
    r = await client.post("/api/siswa", json={"nis": "1" * 31, "nama": "A", "kelas": "XI"})
    assert r.status_code == 422
