from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.models import Bimbingan, Siswa
from app.schemas import BimbinganIn, BimbinganList, BimbinganOut, BimbinganPatch
from app.services.periode import get_or_create_periode

router = APIRouter(tags=["bimbingan"])


def _base():
    return select(Bimbingan, Siswa.nama, Siswa.kelas).join(Siswa, Siswa.id == Bimbingan.siswa_id)


def _to_out(row) -> BimbinganOut:
    b, nama, kelas = row
    return BimbinganOut(
        id=b.id,
        siswa_id=b.siswa_id,
        nama_siswa=nama,
        kelas=kelas,
        tanggal=b.tanggal,
        tahun_ajaran=b.tahun_ajaran,
        semester=b.semester,
        jenis=b.jenis,
        catatan=b.catatan,
        tindak_lanjut=b.tindak_lanjut,
        status=b.status,
    )


async def _fetch_one(db: AsyncSession, bimbingan_id: int) -> BimbinganOut:
    row = (await db.execute(_base().where(Bimbingan.id == bimbingan_id))).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Bimbingan tidak ditemukan")
    return _to_out(row)


async def _require_siswa(db: AsyncSession, siswa_id: int) -> None:
    siswa = await db.get(Siswa, siswa_id)
    if siswa is None or not siswa.aktif:
        raise HTTPException(status_code=404, detail="Siswa tidak ditemukan")


@router.get("/api/bimbingan", response_model=BimbinganList)
async def list_bimbingan(
    siswa_id: int | None = None,
    kelas: str | None = None,
    tahun_ajaran: str | None = None,
    semester: str | None = None,
    jenis: str | None = None,
    status_filter: str | None = Query(default=None, alias="status"),
    dari: date | None = None,
    sampai: date | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=500),
    db: AsyncSession = Depends(session),
) -> BimbinganList:
    stmt = _base().where(Siswa.aktif.is_(True))
    filters = {
        Bimbingan.siswa_id: siswa_id,
        Siswa.kelas: kelas,
        Bimbingan.tahun_ajaran: tahun_ajaran,
        Bimbingan.semester: semester,
        Bimbingan.jenis: jenis,
        Bimbingan.status: status_filter,
    }
    for column, value in filters.items():
        if value not in (None, ""):
            stmt = stmt.where(column == value)
    # DATE vs DATE: kedua batas inklusif, tanpa komponen jam.
    if dari:
        stmt = stmt.where(Bimbingan.tanggal >= dari)
    if sampai:
        stmt = stmt.where(Bimbingan.tanggal <= sampai)

    total = await db.scalar(select(func.count()).select_from(stmt.subquery()))
    rows = (
        await db.execute(
            stmt.order_by(Bimbingan.tanggal.desc(), Bimbingan.id.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).all()
    return BimbinganList(items=[_to_out(r) for r in rows], total=total or 0)


@router.get("/api/siswa/{siswa_id}/bimbingan", response_model=list[BimbinganOut])
async def siswa_timeline(
    siswa_id: int,
    tahun_ajaran: str | None = None,
    semester: str | None = None,
    db: AsyncSession = Depends(session),
) -> list[BimbinganOut]:
    await _require_siswa(db, siswa_id)
    stmt = _base().where(Siswa.aktif.is_(True)).where(Bimbingan.siswa_id == siswa_id)
    if tahun_ajaran:
        stmt = stmt.where(Bimbingan.tahun_ajaran == tahun_ajaran)
    if semester:
        stmt = stmt.where(Bimbingan.semester == semester)
    rows = (await db.execute(stmt.order_by(Bimbingan.tanggal.desc(), Bimbingan.id.desc()))).all()
    return [_to_out(r) for r in rows]


@router.post("/api/bimbingan", response_model=BimbinganOut, status_code=status.HTTP_201_CREATED)
async def create_bimbingan(body: BimbinganIn, db: AsyncSession = Depends(session)) -> BimbinganOut:
    await _require_siswa(db, body.siswa_id)
    data = body.model_dump()
    if not data["tahun_ajaran"] or not data["semester"]:
        periode = await get_or_create_periode(db)
        data["tahun_ajaran"] = data["tahun_ajaran"] or periode.tahun_ajaran
        data["semester"] = data["semester"] or periode.semester
    row = Bimbingan(**data)
    db.add(row)
    await db.commit()
    return await _fetch_one(db, row.id)


@router.patch("/api/bimbingan/{bimbingan_id}", response_model=BimbinganOut)
async def patch_bimbingan(
    bimbingan_id: int, body: BimbinganPatch, db: AsyncSession = Depends(session)
) -> BimbinganOut:
    row = await db.get(Bimbingan, bimbingan_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Bimbingan tidak ditemukan")
    changes = {k: v for k, v in body.model_dump(exclude_unset=True).items() if v is not None}
    if "siswa_id" in changes:
        await _require_siswa(db, changes["siswa_id"])
    for field, value in changes.items():
        setattr(row, field, value)
    await db.commit()
    return await _fetch_one(db, bimbingan_id)


@router.delete("/api/bimbingan/{bimbingan_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_bimbingan(bimbingan_id: int, db: AsyncSession = Depends(session)) -> Response:
    row = await db.get(Bimbingan, bimbingan_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Bimbingan tidak ditemukan")
    await db.delete(row)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
