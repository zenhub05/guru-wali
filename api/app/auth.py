import hashlib
import hmac
import secrets

from fastapi import Cookie, HTTPException, Response, status

from app.config import settings

COOKIE_NAME = "gw_session"


def verify_password(plain: str, expected: str) -> bool:
    return secrets.compare_digest(plain.encode(), expected.encode())


def make_token() -> str:
    return hmac.new(
        settings.secret_key.encode(),
        f"gw:{settings.app_password}".encode(),
        hashlib.sha256,
    ).hexdigest()


def auth_enabled() -> bool:
    return bool(settings.app_password)


def is_authenticated(token: str | None) -> bool:
    if not auth_enabled():
        return True
    if not token:
        return False
    return secrets.compare_digest(token, make_token())


def set_session_cookie(response: Response) -> None:
    response.set_cookie(
        COOKIE_NAME,
        make_token(),
        httponly=True,
        samesite="lax",
        max_age=43200,
        path="/",
    )


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(COOKIE_NAME, path="/")


def ensure_authenticated(token: str | None = Cookie(default=None, alias=COOKIE_NAME)) -> None:
    if not is_authenticated(token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Sesi tidak valid"
        )
