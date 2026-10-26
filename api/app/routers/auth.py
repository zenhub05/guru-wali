from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from pydantic import BaseModel

from app.auth import (
    COOKIE_NAME,
    auth_enabled,
    clear_session_cookie,
    is_authenticated,
    set_session_cookie,
    verify_password,
)
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginIn(BaseModel):
    password: str


@router.post("/login", status_code=status.HTTP_204_NO_CONTENT)
async def login(body: LoginIn, response: Response) -> Response:
    if not auth_enabled():
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    if not verify_password(body.password, settings.app_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Password salah"
        )
    set_session_cookie(response)
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(response: Response) -> Response:
    clear_session_cookie(response)
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


@router.get("/me")
async def me(
    gw_session: str | None = Cookie(default=None, alias=COOKIE_NAME),
) -> dict[str, bool]:
    return {"authenticated": is_authenticated(gw_session)}
