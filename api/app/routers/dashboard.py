from datetime import date, datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.enums import JENIS_VALUES, STATUS_VALUES, StatusBimbingan
from app.models import Bimbingan, Siswa
from app.services.periode import JAKARTA

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


class TrenTitik(BaseModel):
    bulan: str
    jumlah: int


class TerakhirDibimbing(BaseModel):
    bimbingan_id: int
    id: int
    nama: str
    kelas: str
    tanggal: date
    status: str


class PerluPerhatian(BaseModel):
    id: int
    nama: str
    kelas: str
    status_terakhir: str
    tanggal_terakhir: date


class DashboardOut(BaseModel):
    total_siswa: int
    total_bimbingan: int
    butuh_bantuan: int
    belum_dibimbing: int
    status_dist: dict[str, int]
    siswa_status_dist: dict[str, int]
    jenis_dist: dict[str, int]
    tren_bulanan: list[TrenTitik]
    terakhir_dibimbing: list[TerakhirDibimbing]
    perlu_perhatian: list[PerluPerhatian]


def last_12_months(today: date) -> list[str]:
    """Daftar 'YYYY-MM' dari 11 bulan lalu sampai bulan ini, urut naik."""
    months = []
    y, m = today.year, today.month
    for _ in range(12):
        months.append(f"{y:04d}-{m:02d}")
        y, m = (y - 1, 12) if m == 1 else (y, m - 1)
    return months[::-1]


@router.get("", response_model=DashboardOut)
async def dashboard(
    tahun_ajaran: str | None = None,
    semester: str | None = None,
    kelas: str | None = None,
    db: AsyncSession = Depends(session),
) -> DashboardOut:
    siswa_filter = [Siswa.aktif.is_(True)]
    if kelas:
        siswa_filter.append(Siswa.kelas == kelas)

    # Bimbingan dalam cakupan: siswa aktif (+kelas) dan periode bila diminta.
    scope = [Bimbingan.siswa_id == Siswa.id, *siswa_filter]
    if tahun_ajaran:
        scope.append(Bimbingan.tahun_ajaran == tahun_ajaran)
    if semester:
        scope.append(Bimbingan.semester == semester)

    total_siswa = await db.scalar(select(func.count(Siswa.id)).where(*siswa_filter)) or 0

    status_rows = (
        await db.execute(
            select(Bimbingan.status, func.count()).select_from(Bimbingan).join(Siswa)
            .where(*scope).group_by(Bimbingan.status)
        )
    ).all()
    status_dist = {v: 0 for v in STATUS_VALUES} | dict(status_rows)

    jenis_rows = (
        await db.execute(
            select(Bimbingan.jenis, func.count()).select_from(Bimbingan).join(Siswa)
            .where(*scope).group_by(Bimbingan.jenis)
        )
    ).all()
    jenis_dist = {v: 0 for v in JENIS_VALUES} | dict(jenis_rows)

    # Status terakhir per siswa di dalam cakupan (window function).
    rn = func.row_number().over(
        partition_by=Bimbingan.siswa_id,
        order_by=(Bimbingan.tanggal.desc(), Bimbingan.id.desc()),
    ).label("rn")
    ranked = (
        select(Bimbingan.siswa_id, Bimbingan.status, Bimbingan.tanggal, rn)
        .join(Siswa).where(*scope).subquery()
    )
    latest = (
        await db.execute(
            select(ranked.c.siswa_id, ranked.c.status, ranked.c.tanggal, Siswa.nama, Siswa.kelas)
            .join(Siswa, Siswa.id == ranked.c.siswa_id)
            .where(ranked.c.rn == 1)
        )
    ).all()

    butuh = StatusBimbingan.BUTUH_BANTUAN.value
    perlu = StatusBimbingan.PERLU_PERHATIAN.value
    priority = {butuh: 0, perlu: 1}
    perhatian = sorted(
        (r for r in latest if r.status in priority),
        key=lambda r: (priority[r.status], r.tanggal),
    )[:5]

    terakhir = (
        await db.execute(
            select(
                Bimbingan.id.label("bimbingan_id"),
                Siswa.id,
                Siswa.nama,
                Siswa.kelas,
                Bimbingan.tanggal,
                Bimbingan.status,
            )
            .select_from(Bimbingan).join(Siswa).where(*scope)
            .order_by(Bimbingan.tanggal.desc(), Bimbingan.id.desc()).limit(5)
        )
    ).all()

    siswa_status_dist = {v: 0 for v in STATUS_VALUES}
    for r in latest:
        if r.status in siswa_status_dist:
            siswa_status_dist[r.status] += 1

    # Tren: 12 bulan terakhir, hanya filter kelas (bukan periode — rentangnya lintas semester).
    months = last_12_months(datetime.now(JAKARTA).date())
    bulan_col = func.to_char(Bimbingan.tanggal, "YYYY-MM")
    tren_rows = dict(
        (
            await db.execute(
                select(bulan_col, func.count()).select_from(Bimbingan).join(Siswa)
                .where(Bimbingan.siswa_id == Siswa.id, *siswa_filter, bulan_col >= months[0])
                .group_by(bulan_col)
            )
        ).all()
    )

    return DashboardOut(
        total_siswa=total_siswa,
        total_bimbingan=sum(status_dist.values()),
        butuh_bantuan=sum(1 for r in latest if r.status == butuh),
        belum_dibimbing=total_siswa - len(latest),
        status_dist=status_dist,
        siswa_status_dist=siswa_status_dist,
        jenis_dist=jenis_dist,
        tren_bulanan=[TrenTitik(bulan=m, jumlah=tren_rows.get(m, 0)) for m in months],
        terakhir_dibimbing=[
            TerakhirDibimbing(
                bimbingan_id=r.bimbingan_id,
                id=r.id,
                nama=r.nama,
                kelas=r.kelas,
                tanggal=r.tanggal,
                status=r.status,
            )
            for r in terakhir
        ],
        perlu_perhatian=[
            PerluPerhatian(id=r.siswa_id, nama=r.nama, kelas=r.kelas,
                           status_terakhir=r.status, tanggal_terakhir=r.tanggal)
            for r in perhatian
        ],
    )
