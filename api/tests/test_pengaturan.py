async def test_periode_defaults_to_current_semester(client):
    r = await client.get("/api/pengaturan/periode")
    assert r.json()["semester"] in ("Ganjil", "Genap")


async def test_put_periode_persists(client):
    await client.put(
        "/api/pengaturan/periode",
        json={"tahun_ajaran": "2026/2027", "semester": "Genap"},
    )
    assert (await client.get("/api/pengaturan/periode")).json() == {
        "tahun_ajaran": "2026/2027",
        "semester": "Genap",
    }


async def test_rejects_bad_tahun_ajaran_format(client):
    r = await client.put(
        "/api/pengaturan/periode",
        json={"tahun_ajaran": "2026", "semester": "Genap"},
    )
    assert r.status_code == 422


async def test_sekolah_and_guru_roundtrip(client):
    await client.put(
        "/api/pengaturan/sekolah",
        json={"nama_sekolah": "SMK NEGERI 1 JOGONALAN", "npsn": "20309692"},
    )
    assert (await client.get("/api/pengaturan/sekolah")).json()["npsn"] == "20309692"

    await client.put("/api/pengaturan/guru", json={"nama": "Tuti", "nip": "123"})
    assert (await client.get("/api/pengaturan/guru")).json()["nama"] == "Tuti"
