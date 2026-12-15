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
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
]
TIMEOUT_S = 60


class PdfRenderError(RuntimeError):
    pass


def format_tanggal(d: date) -> str:
    return f"{d.day} {BULAN[d.month - 1]} {d.year}"


def find_browsers() -> list[str]:
    if settings.browser_path:
        return [settings.browser_path] if os.path.isfile(settings.browser_path) else []
    return [p for p in _CANDIDATES if os.path.isfile(p)]


def find_browser() -> str | None:
    return next(iter(find_browsers()), None)


def render_html(template: str, ctx: dict) -> str:
    return _env.get_template(template).render(**ctx)


def _print_to_pdf(html: str) -> bytes:
    browsers = find_browsers()
    if not browsers:
        raise PdfRenderError("Browser untuk PDF tidak ditemukan")
    last_timed_out = False
    with tempfile.TemporaryDirectory(prefix="gw-pdf-", ignore_cleanup_errors=True) as tmp:
        src = Path(tmp) / "laporan.html"
        src.write_text(html, encoding="utf-8")
        for idx, browser in enumerate(browsers):
            out = Path(tmp) / f"laporan-{idx}.pdf"
            cmd = [
                browser, "--headless=new", "--disable-gpu", "--no-first-run",
                "--no-sandbox", "--disable-dev-shm-usage",
                "--no-pdf-header-footer", f"--user-data-dir={Path(tmp) / f'profile-{idx}'}",
                f"--print-to-pdf={out}", src.as_uri(),
            ]
            try:
                subprocess.run(cmd, capture_output=True, timeout=TIMEOUT_S, check=False)
            except subprocess.TimeoutExpired:
                last_timed_out = True
                continue
            if out.exists():
                data = out.read_bytes()
                if data[:5] == b"%PDF-":
                    return data
    if last_timed_out:
        raise PdfRenderError("Pembuatan PDF melebihi batas waktu")
    raise PdfRenderError("Browser gagal membuat PDF")


async def render_pdf(template: str, ctx: dict) -> bytes:
    html = render_html(template, ctx)
    return await asyncio.to_thread(_print_to_pdf, html)
