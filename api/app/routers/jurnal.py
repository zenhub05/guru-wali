from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.models import Jurnal, Siswa
from app.schemas import JurnalIn, JurnalList, JurnalOut, JurnalPatch
from app.services.periode import get_or_create_periode

router = APIRouter(prefix="/api/jurnal", tags=["jurnal"])


def _base():
    return select(Jurnal, Siswa.nama).outerjoin(Siswa, Siswa.id == Jurnal.siswa_id)


def _to_out(row) -> JurnalOut:
    j, nama = row
    return JurnalOut(
        id=j.id,
        tanggal=j.tanggal,
        waktu=j.waktu,
        tahun_ajaran=j.tahun_ajaran,
        semester=j.semester,
        siswa_id=j.siswa_id,
        nama_siswa=nama,
        kelompok=j.kelompok,
        fokus=j.fokus,
        topik=j.topik,
        tindak_lanjut=j.tindak_lanjut,
        durasi_menit=j.durasi_menit,
    )


async def _fetch_one(db: AsyncSession, jurnal_id: int) -> JurnalOut:
    row = (await db.execute(_base().where(Jurnal.id == jurnal_id))).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Jurnal tidak ditemukan")
    return _to_out(row)


async def _require_siswa(db: AsyncSession, siswa_id: int | None) -> None:
    if siswa_id is not None:
        siswa = await db.get(Siswa, siswa_id)
        if siswa is None or not siswa.aktif:
            raise HTTPException(status_code=404, detail="Siswa tidak ditemukan")


def month_range(bulan: str) -> tuple[date, date]:
    year, month = (int(p) for p in bulan.split("-"))
    start = date(year, month, 1)
    end = date(year + (month == 12), month % 12 + 1, 1)
    return start, end


@router.get("", response_model=JurnalList)
async def list_jurnal(
    tahun_ajaran: str | None = None,
    semester: str | None = None,
    bulan: str | None = Query(default=None, pattern=r"^\d{4}-(0[1-9]|1[0-2])$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=100, ge=1, le=500),
    db: AsyncSession = Depends(session),
) -> JurnalList:
    stmt = _base()
    if tahun_ajaran:
        stmt = stmt.where(Jurnal.tahun_ajaran == tahun_ajaran)
    if semester:
        stmt = stmt.where(Jurnal.semester == semester)
    if bulan:
        start, end = month_range(bulan)
        stmt = stmt.where(Jurnal.tanggal >= start, Jurnal.tanggal < end)

    total = await db.scalar(select(func.count()).select_from(stmt.subquery()))
    rows = (
        await db.execute(
            stmt.order_by(Jurnal.tanggal.desc(), Jurnal.waktu.desc(), Jurnal.id.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).all()
    return JurnalList(items=[_to_out(r) for r in rows], total=total or 0)


@router.post("", response_model=JurnalOut, status_code=status.HTTP_201_CREATED)
async def create_jurnal(body: JurnalIn, db: AsyncSession = Depends(session)) -> JurnalOut:
    await _require_siswa(db, body.siswa_id)
    data = body.model_dump()
    if not data["tahun_ajaran"] or not data["semester"]:
        periode = await get_or_create_periode(db)
        data["tahun_ajaran"] = data["tahun_ajaran"] or periode.tahun_ajaran
        data["semester"] = data["semester"] or periode.semester
    row = Jurnal(**data)
    db.add(row)
    await db.commit()
    return await _fetch_one(db, row.id)


@router.patch("/{jurnal_id}", response_model=JurnalOut)
async def patch_jurnal(
    jurnal_id: int, body: JurnalPatch, db: AsyncSession = Depends(session)
) -> JurnalOut:
    row = await db.get(Jurnal, jurnal_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Jurnal tidak ditemukan")
    raw = body.model_dump(exclude_unset=True)
    nullable = {"siswa_id", "kelompok"}
    changes = {k: v for k, v in raw.items() if v is not None or k in nullable}
    if "siswa_id" in changes:
        await _require_siswa(db, changes["siswa_id"])
    new_siswa = changes.get("siswa_id", row.siswa_id)
    new_kelompok = changes.get("kelompok", row.kelompok)
    if new_siswa is None and not new_kelompok:
        raise HTTPException(status_code=422, detail="Pilih siswa atau isi kelompok")
    for field, value in changes.items():
        setattr(row, field, value)
    await db.commit()
    return await _fetch_one(db, jurnal_id)


@router.delete("/{jurnal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_jurnal(jurnal_id: int, db: AsyncSession = Depends(session)) -> Response:
    row = await db.get(Jurnal, jurnal_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Jurnal tidak ditemukan")
    await db.delete(row)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
