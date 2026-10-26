from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.models import Bimbingan, Guru, Jurnal, Sekolah, Siswa
from app.routers.jurnal import month_range
from app.services.excel_export import build_workbook
from app.services.pdf_report import PdfRenderError, format_tanggal, render_pdf
from app.services.periode import JAKARTA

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


# --- PDF ---

_SEKOLAH_FIELDS = ("nama_sekolah", "kecamatan", "nama_kepala_sekolah", "nip_kepala_sekolah")
_GURU_FIELDS = ("nama", "nip", "email", "hp", "jabatan", "unit_kerja")


async def _profil(db: AsyncSession) -> dict:
    sekolah = await db.scalar(select(Sekolah).limit(1))
    guru = await db.scalar(select(Guru).limit(1))
    s = {f: getattr(sekolah, f, "") or "" for f in _SEKOLAH_FIELDS}
    g = {f: getattr(guru, f, "") or "" for f in _GURU_FIELDS}
    tempat = s["kecamatan"] or "Jogonalan"
    return {
        "sekolah": s,
        "guru": g,
        "tempat_tanggal": f"{tempat}, {format_tanggal(datetime.now(JAKARTA).date())}",
    }


def _periode_label(tahun_ajaran: str | None, semester: str | None) -> str:
    return " ".join(p for p in (tahun_ajaran, semester) if p)


async def _rows_for(db, siswa_id, tahun_ajaran, semester, dari, sampai) -> list[dict]:
    stmt = _period(select(Bimbingan).where(Bimbingan.siswa_id == siswa_id),
                   Bimbingan, tahun_ajaran, semester, dari, sampai)
    return [
        {"tanggal": b.tanggal.strftime("%d-%m-%Y"), "jenis": b.jenis, "catatan": b.catatan,
         "tindak_lanjut": b.tindak_lanjut, "status": b.status}
        for b in await db.scalars(stmt.order_by(Bimbingan.tanggal, Bimbingan.id))
    ]


async def _pdf_response(template: str, ctx: dict, filename: str) -> Response:
    try:
        pdf = await render_pdf(template, ctx)
    except PdfRenderError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    return Response(content=pdf, media_type="application/pdf",
                    headers={"Content-Disposition": f'inline; filename="{filename}"'})


def _siswa_dict(s: Siswa) -> dict:
    return {"nama": s.nama, "nis": s.nis, "kelas": s.kelas}


@router.get("/siswa/{siswa_id}.pdf")
async def laporan_siswa(
    siswa_id: int,
    tahun_ajaran: str | None = None,
    semester: str | None = None,
    dari: date | None = None,
    sampai: date | None = None,
    db: AsyncSession = Depends(session),
) -> Response:
    siswa = await db.get(Siswa, siswa_id)
    if siswa is None:
        raise HTTPException(status_code=404, detail="Siswa tidak ditemukan")
    rows = await _rows_for(db, siswa_id, tahun_ajaran, semester, dari, sampai)
    ctx = await _profil(db) | {
        "periode": _periode_label(tahun_ajaran, semester),
        "halaman": [{"siswa": _siswa_dict(siswa), "rows": rows}],
    }
    return await _pdf_response("laporan_siswa.html", ctx,
                               _filename(f"laporan-{siswa.nis}", tahun_ajaran, semester, "pdf"))


@router.get("/kelas.pdf")
async def laporan_kelas(
    kelas: str = Query(min_length=1),
    tahun_ajaran: str | None = None,
    semester: str | None = None,
    dari: date | None = None,
    sampai: date | None = None,
    db: AsyncSession = Depends(session),
) -> Response:
    siswa = (await db.scalars(
        select(Siswa).where(Siswa.kelas == kelas, Siswa.aktif.is_(True)).order_by(Siswa.nama)
    )).all()
    if not siswa:
        raise HTTPException(status_code=404, detail=f"Tidak ada siswa aktif di kelas {kelas}")
    halaman = [
        {"siswa": _siswa_dict(s), "rows": await _rows_for(db, s.id, tahun_ajaran, semester, dari, sampai)}
        for s in siswa
    ]
    ctx = await _profil(db) | {"periode": _periode_label(tahun_ajaran, semester), "halaman": halaman}
    slug = kelas.replace(" ", "-")
    return await _pdf_response("laporan_siswa.html", ctx,
                               _filename(f"laporan-{slug}", tahun_ajaran, semester, "pdf"))


@router.get("/jurnal.pdf")
async def laporan_jurnal(
    tahun_ajaran: str | None = None,
    semester: str | None = None,
    bulan: str | None = Query(default=None, pattern=r"^\d{4}-(0[1-9]|1[0-2])$"),
    db: AsyncSession = Depends(session),
) -> Response:
    stmt = select(Jurnal, Siswa.nama).outerjoin(Siswa, Siswa.id == Jurnal.siswa_id)
    stmt = _period(stmt, Jurnal, tahun_ajaran, semester, None, None)
    if bulan:
        start, end = month_range(bulan)
        stmt = stmt.where(Jurnal.tanggal >= start, Jurnal.tanggal < end)
    rows = [
        {"tanggal": j.tanggal.strftime("%d-%m-%Y"), "waktu": j.waktu.strftime("%H:%M"),
         "subjek": nama or j.kelompok, "fokus": j.fokus, "topik": j.topik,
         "tindak_lanjut": j.tindak_lanjut, "durasi_menit": j.durasi_menit}
        for j, nama in (await db.execute(stmt.order_by(Jurnal.tanggal, Jurnal.waktu, Jurnal.id))).all()
    ]
    label = _periode_label(tahun_ajaran, semester)
    if bulan:
        y, m = (int(x) for x in bulan.split("-"))
        label = " ".join(p for p in (label, f"Bulan {format_tanggal(date(y, m, 1))[2:].strip()}") if p)
    ctx = await _profil(db) | {
        "periode": label, "rows": rows, "total_menit": sum(r["durasi_menit"] for r in rows),
    }
    return await _pdf_response("jurnal.html", ctx, _filename("jurnal", tahun_ajaran, semester, "pdf"))
