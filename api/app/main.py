from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.db import get_session
from app.routers import auth as auth_router
from app.routers import bimbingan as bimbingan_router
from app.routers import jurnal as jurnal_router
from app.routers import pengaturan as pengaturan_router
from app.routers import siswa as siswa_router

app = FastAPI(title="Guru Wali API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router.router)
app.include_router(bimbingan_router.router)
app.include_router(jurnal_router.router)
app.include_router(siswa_router.router)
app.include_router(pengaturan_router.router)


@app.get("/api/health")
async def health(session: AsyncSession = Depends(get_session)) -> dict[str, str]:
    await session.execute(text("SELECT 1"))
    return {"status": "ok", "db": "ok"}
