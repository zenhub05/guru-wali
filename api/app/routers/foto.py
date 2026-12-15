from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.enums import KATEGORI_FOTO_VALUES, SEMESTER_VALUES
from app.models import FotoBimbingan, Siswa
from app.schemas import TAHUN_AJARAN_RE, FotoOut
from app.services.periode import get_or_create_periode

router = APIRouter(prefix="/api/foto", tags=["foto"])

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads" / "foto"

_MEDIA_BY_EXT = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}


def resolve_foto_path(filename: str) -> Path:
    return UPLOAD_DIR / Path(filename).name


def _detect_image(data: bytes) -> tuple[str, str] | None:
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png", "image/png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg", "image/jpeg"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp", "image/webp"
    return None


def _to_out(row: tuple) -> FotoOut:
    f, nama_siswa = row
    return FotoOut(
        id=f.id,
        kategori=f.kategori,
        siswa_id=f.siswa_id,
        nama_siswa=nama_siswa,
        tahun_ajaran=f.tahun_ajaran,
        semester=f.semester,
        keterangan=f.keterangan,
        url=f"/api/foto/{f.id}/file",
    )


@router.get("", response_model=list[FotoOut])
async def list_foto(
    tahun_ajaran: str | None = None,
    semester: str | None = None,
    kategori: str | None = None,
    db: AsyncSession = Depends(session),
) -> list[FotoOut]:
    stmt = select(FotoBimbingan, Siswa.nama).outerjoin(Siswa, Siswa.id == FotoBimbingan.siswa_id)
    if tahun_ajaran:
        stmt = stmt.where(FotoBimbingan.tahun_ajaran == tahun_ajaran)
    if semester:
        stmt = stmt.where(FotoBimbingan.semester == semester)
    if kategori:
        stmt = stmt.where(FotoBimbingan.kategori == kategori)
    rows = (await db.execute(stmt.order_by(FotoBimbingan.created_at.desc(), FotoBimbingan.id.desc()))).all()
    return [_to_out(r) for r in rows]


@router.post("", response_model=FotoOut, status_code=status.HTTP_201_CREATED)
async def upload_foto(
    file: UploadFile = File(...),
    kategori: str = Form(...),
    siswa_id: int | None = Form(default=None),
    tahun_ajaran: str | None = Form(default=None),
    semester: str | None = Form(default=None),
    keterangan: str = Form(default=""),
    db: AsyncSession = Depends(session),
) -> FotoOut:
    if kategori not in KATEGORI_FOTO_VALUES:
        raise HTTPException(
            status_code=422,
            detail=f"kategori harus salah satu dari: {', '.join(KATEGORI_FOTO_VALUES)}",
        )
    if tahun_ajaran and not TAHUN_AJARAN_RE.match(tahun_ajaran):
        raise HTTPException(status_code=422, detail="tahun_ajaran harus berformat YYYY/YYYY")
    if semester and semester not in SEMESTER_VALUES:
        raise HTTPException(status_code=422, detail="semester harus Ganjil atau Genap")

    nama_siswa: str | None = None
    if siswa_id is not None:
        siswa = await db.get(Siswa, siswa_id)
        if siswa is None or not siswa.aktif:
            raise HTTPException(status_code=404, detail="Siswa tidak ditemukan")
        nama_siswa = siswa.nama

    data = await file.read()
    detected = _detect_image(data)
    if detected is None:
        raise HTTPException(status_code=422, detail="File harus berupa gambar JPG, PNG, atau WEBP yang valid")

    ext, _ = detected
    if not tahun_ajaran or not semester:
        periode = await get_or_create_periode(db)
        tahun_ajaran = tahun_ajaran or periode.tahun_ajaran
        semester = semester or periode.semester

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}.{ext}"
    (UPLOAD_DIR / filename).write_bytes(data)

    row = FotoBimbingan(
        kategori=kategori,
        siswa_id=siswa_id,
        tahun_ajaran=tahun_ajaran,
        semester=semester,
        keterangan=" ".join(keterangan.split())[:300],
        file_path=filename,
    )
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return _to_out((row, nama_siswa))


@router.get("/{foto_id}/file")
async def get_foto_file(foto_id: int, db: AsyncSession = Depends(session)) -> Response:
    row = await db.get(FotoBimbingan, foto_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Foto tidak ditemukan")
    path = resolve_foto_path(row.file_path)
    if not path.is_file():
        raise HTTPException(status_code=404, detail="File foto tidak ditemukan")
    media_type = _MEDIA_BY_EXT.get(path.suffix.lower(), "application/octet-stream")
    return Response(
        content=path.read_bytes(),
        media_type=media_type,
        headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600"},
    )


@router.delete("/{foto_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_foto(foto_id: int, db: AsyncSession = Depends(session)) -> Response:
    row = await db.get(FotoBimbingan, foto_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Foto tidak ditemukan")
    path = resolve_foto_path(row.file_path)
    await db.delete(row)
    await db.commit()
    if path.is_file():
        path.unlink(missing_ok=True)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
