from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.models import Bimbingan, Jurnal, Siswa
from app.schemas import SiswaIn, SiswaList, SiswaOut, SiswaPatch

router = APIRouter(prefix="/api/siswa", tags=["siswa"])


def _jumlah_col():
    return (
        select(func.count(Bimbingan.id))
        .where(Bimbingan.siswa_id == Siswa.id)
        .correlate(Siswa)
        .scalar_subquery()
    )


def _status_terakhir_col():
    return (
        select(Bimbingan.status)
        .where(Bimbingan.siswa_id == Siswa.id)
        .order_by(Bimbingan.tanggal.desc(), Bimbingan.id.desc())
        .limit(1)
        .correlate(Siswa)
        .scalar_subquery()
    )


def _tanggal_terakhir_col():
    return (
        select(Bimbingan.tanggal)
        .where(Bimbingan.siswa_id == Siswa.id)
        .order_by(Bimbingan.tanggal.desc(), Bimbingan.id.desc())
        .limit(1)
        .correlate(Siswa)
        .scalar_subquery()
    )


def _to_out(row) -> SiswaOut:
    siswa, jumlah, status_terakhir, tanggal_terakhir = row
    out = SiswaOut.model_validate(siswa)
    out.jumlah_bimbingan = jumlah or 0
    out.status_terakhir = status_terakhir
    out.tanggal_terakhir = tanggal_terakhir
    return out


async def _fetch_one(db: AsyncSession, siswa_id: int) -> SiswaOut:
    row = (
        await db.execute(
            select(Siswa, _jumlah_col(), _status_terakhir_col(), _tanggal_terakhir_col()).where(
                Siswa.id == siswa_id
            )
        )
    ).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Siswa tidak ditemukan")
    return _to_out(row)


@router.get("", response_model=SiswaList)
async def list_siswa(
    kelas: str | None = None,
    q: str | None = None,
    status_filter: str | None = Query(default=None, alias="status"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=500),
    db: AsyncSession = Depends(session),
) -> SiswaList:
    jumlah = _jumlah_col()
    status_terakhir = _status_terakhir_col()
    tanggal_terakhir = _tanggal_terakhir_col()
    stmt = select(Siswa, jumlah, status_terakhir, tanggal_terakhir).where(Siswa.aktif.is_(True))
    if kelas:
        stmt = stmt.where(Siswa.kelas == kelas)
    if q and q.strip():
        term = " ".join(q.split()).lower()
        stmt = stmt.where(
            or_(func.lower(Siswa.nama).contains(term, autoescape=True), Siswa.nis.startswith(term, autoescape=True))
        )
    if status_filter == "Belum Dibimbing":
        stmt = stmt.where(status_terakhir.is_(None))
    elif status_filter:
        stmt = stmt.where(status_terakhir == status_filter)

    total = await db.scalar(select(func.count()).select_from(stmt.subquery()))
    rows = (
        await db.execute(
            stmt.order_by(Siswa.kelas, Siswa.nama)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).all()
    return SiswaList(items=[_to_out(r) for r in rows], total=total or 0)


@router.post("", response_model=SiswaOut, status_code=status.HTTP_201_CREATED)
async def create_siswa(body: SiswaIn, db: AsyncSession = Depends(session)) -> SiswaOut:
    existing = await db.scalar(select(Siswa).where(Siswa.nis == body.nis))
    if existing is not None:
        if existing.aktif:
            raise HTTPException(status_code=409, detail=f"NIS {body.nis} sudah terdaftar")
        existing.nama = body.nama
        existing.kelas = body.kelas
        existing.aktif = True
        await db.commit()
        return await _fetch_one(db, existing.id)
    siswa = Siswa(**body.model_dump())
    db.add(siswa)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=409, detail=f"NIS {body.nis} sudah terdaftar")
    return await _fetch_one(db, siswa.id)


@router.get("/{siswa_id}", response_model=SiswaOut)
async def get_siswa(siswa_id: int, db: AsyncSession = Depends(session)) -> SiswaOut:
    return await _fetch_one(db, siswa_id)


@router.patch("/{siswa_id}", response_model=SiswaOut)
async def patch_siswa(
    siswa_id: int, body: SiswaPatch, db: AsyncSession = Depends(session)
) -> SiswaOut:
    siswa = await db.get(Siswa, siswa_id)
    if siswa is None:
        raise HTTPException(status_code=404, detail="Siswa tidak ditemukan")
    for field, value in body.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(siswa, field, value)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=409, detail="NIS sudah terdaftar")
    return await _fetch_one(db, siswa_id)


@router.delete("/{siswa_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_siswa(siswa_id: int, db: AsyncSession = Depends(session)) -> Response:
    siswa = await db.get(Siswa, siswa_id)
    if siswa is None:
        raise HTTPException(status_code=404, detail="Siswa tidak ditemukan")
    punya_bimbingan = await db.scalar(
        select(func.count(Bimbingan.id)).where(Bimbingan.siswa_id == siswa_id)
    )
    punya_jurnal = await db.scalar(
        select(func.count(Jurnal.id)).where(Jurnal.siswa_id == siswa_id)
    )
    if punya_bimbingan or punya_jurnal:
        siswa.aktif = False
    else:
        await db.delete(siswa)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
