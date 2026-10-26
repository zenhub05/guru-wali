import pytest

from app.services.seed_bank import seed_bank

KATEGORI = {
    "Pendampingan Akademik",
    "Pengembangan Kompetensi",
    "Pengembangan Keterampilan",
    "Pembentukan Karakter",
}


@pytest.fixture
async def seeded(session):
    await seed_bank(session)


async def test_seed_is_idempotent(session):
    assert await seed_bank(session) == 40
    assert await seed_bank(session) == 0


async def test_seed_has_forty_entries_four_categories(client, seeded):
    items = (await client.get("/api/bank-catatan")).json()
    assert len(items) == 40
    assert {i["kategori"] for i in items} == KATEGORI


async def test_filter_by_kategori_keeps_excel_order(client, seeded):
    r = await client.get("/api/bank-catatan", params={"kategori": "Pembentukan Karakter"})
    items = r.json()
    assert len(items) == 10
    assert [i["urutan"] for i in items] == list(range(1, 11))
    assert items[0]["topik"] == "Kedisiplinan dalam penggunaan seragam dan atribut sekolah"
    assert items[0]["tindak_lanjut"] == "Memberikan teguran lisan dan pembinaan secara persuasif."


async def test_create_appends_to_end_of_category(client, seeded):
    r = await client.post(
        "/api/bank-catatan",
        json={"kategori": "Pendampingan Akademik", "topik": "Baru", "tindak_lanjut": "Aksi"},
    )
    assert r.status_code == 201
    assert r.json()["urutan"] == 11


async def test_rejects_unknown_kategori_and_blank_text(client):
    r = await client.post(
        "/api/bank-catatan", json={"kategori": "Lain", "topik": "x", "tindak_lanjut": "y"}
    )
    assert r.status_code == 422
    r = await client.post(
        "/api/bank-catatan",
        json={"kategori": "Pembentukan Karakter", "topik": " ", "tindak_lanjut": "y"},
    )
    assert r.status_code == 422


async def test_patch_and_delete(client, seeded):
    item = (await client.get("/api/bank-catatan")).json()[0]
    r = await client.patch(f"/api/bank-catatan/{item['id']}", json={"topik": "Diubah"})
    assert r.json()["topik"] == "Diubah"
    assert (await client.delete(f"/api/bank-catatan/{item['id']}")).status_code == 204
    assert len((await client.get("/api/bank-catatan")).json()) == 39
    assert (await client.delete(f"/api/bank-catatan/{item['id']}")).status_code == 404


async def test_app_startup_seeds_empty_table(engine, monkeypatch):
    from sqlalchemy.ext.asyncio import async_sessionmaker

    import app.main as main

    monkeypatch.setattr(main, "SessionLocal", async_sessionmaker(engine, expire_on_commit=False))
    async with main.lifespan(main.app):
        pass
    async with async_sessionmaker(engine)() as s:
        assert await seed_bank(s) == 0
