from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.models import Guru, Sekolah
from app.schemas import GuruIn, GuruOut, PeriodeIn, PeriodeOut, SekolahIn, SekolahOut
from app.services.periode import get_or_create_periode

router = APIRouter(prefix="/api/pengaturan", tags=["pengaturan"])


async def _get_or_create(db: AsyncSession, model):
    row = await db.scalar(select(model).limit(1))
    if row is None:
        row = model()
        db.add(row)
        await db.commit()
        await db.refresh(row)
    return row


@router.get("/sekolah", response_model=SekolahOut)
async def get_sekolah(db: AsyncSession = Depends(session)):
    return await _get_or_create(db, Sekolah)


@router.put("/sekolah", response_model=SekolahOut)
async def put_sekolah(body: SekolahIn, db: AsyncSession = Depends(session)):
    row = await _get_or_create(db, Sekolah)
    for field, value in body.model_dump().items():
        setattr(row, field, value)
    await db.commit()
    await db.refresh(row)
    return row


@router.get("/guru", response_model=GuruOut)
async def get_guru(db: AsyncSession = Depends(session)):
    return await _get_or_create(db, Guru)


@router.put("/guru", response_model=GuruOut)
async def put_guru(body: GuruIn, db: AsyncSession = Depends(session)):
    row = await _get_or_create(db, Guru)
    for field, value in body.model_dump().items():
        setattr(row, field, value)
    await db.commit()
    await db.refresh(row)
    return row


@router.get("/periode", response_model=PeriodeOut)
async def get_periode(db: AsyncSession = Depends(session)):
    return await get_or_create_periode(db)


@router.put("/periode", response_model=PeriodeOut)
async def put_periode(body: PeriodeIn, db: AsyncSession = Depends(session)):
    row = await get_or_create_periode(db)
    row.tahun_ajaran = body.tahun_ajaran
    row.semester = body.semester
    await db.commit()
    await db.refresh(row)
    return row
