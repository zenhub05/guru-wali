from collections.abc import AsyncIterator

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import ensure_authenticated
from app.db import get_session


async def session(
    db: AsyncSession = Depends(get_session),
    _: None = Depends(ensure_authenticated),
) -> AsyncIterator[AsyncSession]:
    yield db
