from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session

router = APIRouter(prefix="/api/siswa", tags=["siswa"])


@router.get("")
async def list_siswa(db: AsyncSession = Depends(session)) -> dict:
    """Diisi pada Task 5."""
    return {"items": [], "total": 0}
