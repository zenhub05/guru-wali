from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.models import Guru, Sekolah, Siswa
from app.services.excel_import import (
    MAX_BYTES,
    ImportFileError,
    ParsedWorkbook,
    build_siswa_template,
    parse_workbook,
)

router = APIRouter(prefix="/api/impor", tags=["impor"])


class ImportError_(BaseModel):
    baris: int
    pesan: str


class SiswaRow(BaseModel):
    nis: str
    nama: str
    kelas: str


class ImportPreview(BaseModel):
    sekolah: dict[str, str] | None
    guru: dict[str, str] | None
    siswa_valid: int
    siswa_skip: int
    errors: list[ImportError_]
    sample: list[SiswaRow]


class ImportResult(BaseModel):
    sekolah_updated: bool
    guru_updated: bool
    siswa_created: int
    siswa_updated: int


async def _parse(file: UploadFile) -> ParsedWorkbook:
    if not (file.filename or "").lower().endswith(".xlsx"):
        raise HTTPException(status_code=422, detail="Hanya file .xlsx yang diterima")
    data = await file.read(MAX_BYTES + 1)
    try:
        return parse_workbook(data)
    except ImportFileError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


async def _singleton(db: AsyncSession, model):
    row = await db.scalar(select(model).limit(1))
    if row is None:
        row = model()
        db.add(row)
    return row


@router.get("/template")
async def download_template(_db: AsyncSession = Depends(session)) -> Response:
    return Response(
        content=build_siswa_template(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": 'attachment; filename="template-impor-siswa.xlsx"'},
    )


@router.post("/preview", response_model=ImportPreview)
async def preview(file: UploadFile = File(...), _db: AsyncSession = Depends(session)) -> ImportPreview:
    parsed = await _parse(file)
    return ImportPreview(
        sekolah=parsed.sekolah,
        guru=parsed.guru,
        siswa_valid=len(parsed.siswa),
        siswa_skip=parsed.siswa_skip,
        errors=parsed.errors,
        sample=parsed.siswa[:10],
    )


@router.post("/commit", response_model=ImportResult)
async def commit(file: UploadFile = File(...), db: AsyncSession = Depends(session)) -> ImportResult:
    parsed = await _parse(file)

    if parsed.sekolah:
        row = await _singleton(db, Sekolah)
        for k, v in parsed.sekolah.items():
            setattr(row, k, v)
    if parsed.guru:
        row = await _singleton(db, Guru)
        for k, v in parsed.guru.items():
            setattr(row, k, v)
        if not row.unit_kerja and parsed.sekolah:
            row.unit_kerja = parsed.sekolah.get("nama_sekolah", "")

    existing = {
        s.nis: s
        for s in await db.scalars(select(Siswa).where(Siswa.nis.in_([r["nis"] for r in parsed.siswa])))
    } if parsed.siswa else {}
    created = updated = 0
    for r in parsed.siswa:
        s = existing.get(r["nis"])
        if s is None:
            db.add(Siswa(**r))
            created += 1
        else:
            s.nama, s.kelas, s.aktif = r["nama"], r["kelas"], True
            updated += 1

    await db.commit()  # satu transaksi untuk seluruh import
    return ImportResult(
        sekolah_updated=bool(parsed.sekolah),
        guru_updated=bool(parsed.guru),
        siswa_created=created,
        siswa_updated=updated,
    )
