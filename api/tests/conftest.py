import os

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL",
    "postgresql+asyncpg://postgres:postgres@localhost:5432/guruwali_test",
)


@pytest.fixture(scope="session")
def db_url() -> str:
    return TEST_DATABASE_URL


@pytest.fixture(scope="session")
async def engine(db_url):
    from app.models import Base

    eng = create_async_engine(db_url, poolclass=None)
    async with eng.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    yield eng
    await eng.dispose()


@pytest.fixture(autouse=True)
async def clean_tables(engine):
    yield
    from app.models import Base

    tables = ", ".join(f'"{t.name}"' for t in Base.metadata.sorted_tables)
    if tables:
        from sqlalchemy import text

        async with engine.begin() as conn:
            await conn.execute(text(f"TRUNCATE {tables} RESTART IDENTITY CASCADE"))


@pytest.fixture
async def session(engine):
    maker = async_sessionmaker(engine, expire_on_commit=False)
    async with maker() as s:
        yield s


async def _build_client(engine, password: str):
    from app.config import settings
    from app.db import get_session
    from app.main import app

    settings.app_password = password
    maker = async_sessionmaker(engine, expire_on_commit=False)

    async def _get_session():
        async with maker() as s:
            yield s

    app.dependency_overrides[get_session] = _get_session
    transport = ASGITransport(app=app)
    return AsyncClient(transport=transport, base_url="http://test")


@pytest.fixture
async def client_anon(engine):
    c = await _build_client(engine, "rahasia")
    async with c:
        yield c


@pytest.fixture
async def client(engine):
    c = await _build_client(engine, "rahasia")
    async with c:
        r = await c.post("/api/auth/login", json={"password": "rahasia"})
        assert r.status_code == 204
        yield c


@pytest.fixture
async def client_open(engine):
    c = await _build_client(engine, "")
    async with c:
        yield c


_nis_counter = iter(range(100000, 999999))


async def make_siswa(client, kelas: str = "XI RPL 1", nama: str | None = None) -> int:
    nis = str(next(_nis_counter))
    r = await client.post(
        "/api/siswa", json={"nis": nis, "nama": nama or f"Siswa {nis}", "kelas": kelas}
    )
    assert r.status_code == 201, r.text
    return r.json()["id"]


async def make_bimbingan(
    client,
    siswa_id: int,
    status: str = "Baik",
    tanggal: str = "2026-10-20",
    jenis: str = "Pendampingan Akademik",
    **extra,
) -> dict:
    body = {
        "siswa_id": siswa_id,
        "tanggal": tanggal,
        "jenis": jenis,
        "catatan": "catatan",
        "tindak_lanjut": "tindak lanjut",
        "status": status,
        **extra,
    }
    r = await client.post("/api/bimbingan", json=body)
    assert r.status_code == 201, r.text
    return r.json()
