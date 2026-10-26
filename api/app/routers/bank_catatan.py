from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import session
from app.enums import JENIS_VALUES
from app.models import BankCatatan
from app.schemas import BankCatatanIn, BankCatatanOut, BankCatatanPatch

router = APIRouter(prefix="/api/bank-catatan", tags=["bank-catatan"])

# Urutan kategori mengikuti urutan enum (= urutan di Excel), bukan abjad.
_KATEGORI_ORDER = case({v: i for i, v in enumerate(JENIS_VALUES)}, value=BankCatatan.kategori)


async def _get(db: AsyncSession, item_id: int) -> BankCatatan:
    row = await db.get(BankCatatan, item_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Catatan tidak ditemukan")
    return row


@router.get("", response_model=list[BankCatatanOut])
async def list_bank(kategori: str | None = None, db: AsyncSession = Depends(session)):
    stmt = select(BankCatatan)
    if kategori:
        stmt = stmt.where(BankCatatan.kategori == kategori)
    stmt = stmt.order_by(_KATEGORI_ORDER, BankCatatan.urutan, BankCatatan.id)
    return (await db.scalars(stmt)).all()


@router.post("", response_model=BankCatatanOut, status_code=status.HTTP_201_CREATED)
async def create_bank(body: BankCatatanIn, db: AsyncSession = Depends(session)):
    last = await db.scalar(
        select(func.max(BankCatatan.urutan)).where(BankCatatan.kategori == body.kategori)
    )
    row = BankCatatan(**body.model_dump(), urutan=(last or 0) + 1)
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return row


@router.patch("/{item_id}", response_model=BankCatatanOut)
async def patch_bank(item_id: int, body: BankCatatanPatch, db: AsyncSession = Depends(session)):
    row = await _get(db, item_id)
    for field, value in body.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(row, field, value)
    await db.commit()
    await db.refresh(row)
    return row


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_bank(item_id: int, db: AsyncSession = Depends(session)) -> Response:
    await db.delete(await _get(db, item_id))
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
