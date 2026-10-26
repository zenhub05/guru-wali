from datetime import datetime
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.enums import Semester
from app.models import PeriodeAktif

JAKARTA = ZoneInfo("Asia/Jakarta")


def current_period(now: datetime | None = None) -> tuple[str, str]:
    """Tahun ajaran berjalan; Juli-Desember = Ganjil, Januari-Juni = Genap."""
    now = now or datetime.now(JAKARTA)
    year = now.year
    if now.month >= 7:
        return f"{year}/{year + 1}", Semester.GANJIL.value
    return f"{year - 1}/{year}", Semester.GENAP.value


async def get_or_create_periode(db: AsyncSession) -> PeriodeAktif:
    periode = await db.scalar(select(PeriodeAktif).limit(1))
    if periode is None:
        tahun, semester = current_period()
        periode = PeriodeAktif(tahun_ajaran=tahun, semester=semester)
        db.add(periode)
        await db.commit()
        await db.refresh(periode)
    return periode
