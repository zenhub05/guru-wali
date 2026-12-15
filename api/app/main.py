from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.db import SessionLocal, get_session
from app.routers import auth as auth_router
from app.routers import bank_catatan as bank_router
from app.routers import bimbingan as bimbingan_router
from app.routers import dashboard as dashboard_router
from app.routers import foto as foto_router
from app.routers import impor as impor_router
from app.routers import jurnal as jurnal_router
from app.routers import laporan as laporan_router
from app.routers import pengaturan as pengaturan_router
from app.routers import siswa as siswa_router



@asynccontextmanager
async def lifespan(_app: FastAPI):
    from app.services.seed_bank import seed_bank

    async with SessionLocal() as db:
        await seed_bank(db)
    yield


app = FastAPI(title="Guru Wali API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(set([settings.cors_origin, "http://localhost:3000", "http://127.0.0.1:3000"])),
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router.router)
app.include_router(bimbingan_router.router)
app.include_router(jurnal_router.router)
app.include_router(bank_router.router)
app.include_router(dashboard_router.router)
app.include_router(foto_router.router)
app.include_router(impor_router.router)
app.include_router(laporan_router.router)
app.include_router(siswa_router.router)
app.include_router(pengaturan_router.router)


@app.get("/api/health")
async def health(session: AsyncSession = Depends(get_session)) -> dict[str, str]:
    await session.execute(text("SELECT 1"))
    return {"status": "ok", "db": "ok"}
