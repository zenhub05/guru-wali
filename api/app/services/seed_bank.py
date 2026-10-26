import json
from pathlib import Path

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import BankCatatan

SEED_FILE = Path(__file__).resolve().parents[2] / "seed" / "bank_catatan.json"


async def seed_bank(db: AsyncSession) -> int:
    """Isi bank catatan dari sheet Excel bila tabel kosong. Mengembalikan jumlah baris baru."""
    if await db.scalar(select(func.count(BankCatatan.id))):
        return 0
    rows = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    db.add_all(BankCatatan(**row) for row in rows)
    await db.commit()
    return len(rows)
