from datetime import date

from fastapi import APIRouter, Depends, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.models import Bimbingan, Jurnal, Siswa
from app.services.excel_export import build_workbook

router = APIRouter(prefix="/api/laporan", tags=["laporan"])

XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


def _period(stmt, model, tahun_ajaran, semester, dari, sampai):
    if tahun_ajaran:
        stmt = stmt.where(model.tahun_ajaran == tahun_ajaran)
    if semester:
        stmt = stmt.where(model.semester == semester)
    if dari:
        stmt = stmt.where(model.tanggal >= dari)
    if sampai:
        stmt = stmt.where(model.tanggal <= sampai)
    return stmt


def _filename(prefix: str, tahun_ajaran: str | None, semester: str | None, ext: str) -> str:
    parts = [prefix]
    if tahun_ajaran:
        parts.append(tahun_ajaran.replace("/", "-"))
    if semester:
        parts.append(semester)
    return "_".join(parts) + f".{ext}"


@router.get("/export.xlsx")
async def export_xlsx(
    tahun_ajaran: str | None = None,
    semester: str | None = None,
    kelas: str | None = None,
    dari: date | None = None,
    sampai: date | None = None,
    db: AsyncSession = Depends(session),
) -> Response:
    b_stmt = select(Bimbingan, Siswa.nama, Siswa.kelas).join(Siswa)
    if kelas:
        b_stmt = b_stmt.where(Siswa.kelas == kelas)
    b_stmt = _period(b_stmt, Bimbingan, tahun_ajaran, semester, dari, sampai)
    b_rows = (await db.execute(b_stmt.order_by(Bimbingan.tanggal, Bimbingan.id))).all()

    j_stmt = select(Jurnal, Siswa.nama).outerjoin(Siswa, Siswa.id == Jurnal.siswa_id)
    j_stmt = _period(j_stmt, Jurnal, tahun_ajaran, semester, dari, sampai)
    j_rows = (await db.execute(j_stmt.order_by(Jurnal.tanggal, Jurnal.waktu, Jurnal.id))).all()

    bimbingan = [
        [i, b.tanggal, nama, kls, b.jenis, b.catatan, b.tindak_lanjut, b.status, b.tahun_ajaran, b.semester]
        for i, (b, nama, kls) in enumerate(b_rows, start=1)
    ]
    jurnal = [
        [i, j.tanggal, j.waktu, nama or j.kelompok, j.fokus, j.topik, j.tindak_lanjut,
         j.durasi_menit, j.tahun_ajaran, j.semester]
        for i, (j, nama) in enumerate(j_rows, start=1)
    ]
    name = _filename("guru-wali", tahun_ajaran, semester, "xlsx")
    return Response(
        content=build_workbook(bimbingan, jurnal),
        media_type=XLSX,
        headers={"Content-Disposition": f'attachment; filename="{name}"'},
    )
