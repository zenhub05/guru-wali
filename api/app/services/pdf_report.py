"""HTML (Jinja2) -> PDF lewat Microsoft Edge / Chrome headless."""

import asyncio
import os
import subprocess
import tempfile
from datetime import date
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

from app.config import settings

TEMPLATES = Path(__file__).resolve().parents[1] / "templates"
_env = Environment(loader=FileSystemLoader(TEMPLATES), autoescape=select_autoescape(["html"]))

BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
         "Agustus", "September", "Oktober", "November", "Desember"]

_CANDIDATES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
]
TIMEOUT_S = 60


class PdfRenderError(RuntimeError):
    pass


def format_tanggal(d: date) -> str:
    return f"{d.day} {BULAN[d.month - 1]} {d.year}"


def find_browser() -> str | None:
    if settings.browser_path:
        return settings.browser_path if os.path.isfile(settings.browser_path) else None
    return next((p for p in _CANDIDATES if os.path.isfile(p)), None)


def render_html(template: str, ctx: dict) -> str:
    return _env.get_template(template).render(**ctx)


def _print_to_pdf(html: str) -> bytes:
    browser = find_browser()
    if browser is None:
        raise PdfRenderError("Browser untuk PDF tidak ditemukan")
    with tempfile.TemporaryDirectory(prefix="gw-pdf-") as tmp:
        src, out = Path(tmp) / "laporan.html", Path(tmp) / "laporan.pdf"
        src.write_text(html, encoding="utf-8")
        cmd = [
            browser, "--headless=new", "--disable-gpu", "--no-first-run",
            "--no-pdf-header-footer", f"--user-data-dir={Path(tmp) / 'profile'}",
            f"--print-to-pdf={out}", src.as_uri(),
        ]
        try:
            subprocess.run(cmd, capture_output=True, timeout=TIMEOUT_S, check=False)
        except subprocess.TimeoutExpired as exc:
            raise PdfRenderError("Pembuatan PDF melebihi batas waktu") from exc
        if not out.exists() or not out.read_bytes()[:5] == b"%PDF-":
            raise PdfRenderError("Browser gagal membuat PDF")
        return out.read_bytes()


async def render_pdf(template: str, ctx: dict) -> bytes:
    html = render_html(template, ctx)
    return await asyncio.to_thread(_print_to_pdf, html)
