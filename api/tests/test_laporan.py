import re
from datetime import date

import pytest

from app.services.pdf_report import find_browser, format_tanggal, render_html
from tests.conftest import make_bimbingan, make_siswa

needs_browser = pytest.mark.skipif(find_browser() is None, reason="Edge/Chrome tidak ditemukan")


def page_count(pdf: bytes) -> int:
    return len(re.findall(rb"/Type\s*/Page(?!s)", pdf))


@pytest.fixture
async def profil(client):
    await client.put("/api/pengaturan/sekolah", json={
        "nama_sekolah": "SMK NEGERI 1 JOGONALAN", "kecamatan": "Jogonalan",
        "nama_kepala_sekolah": "Tuti Mahriah, S.P.", "nip_kepala_sekolah": "19690920 199303 2 006"})
    await client.put("/api/pengaturan/guru", json={"nama": "Budi Santoso", "nip": "198001012005011001"})


def test_format_tanggal_indonesian():
    assert format_tanggal(date(2026, 3, 27)) == "27 Maret 2026"
    assert format_tanggal(date(2026, 10, 1)) == "1 Oktober 2026"


def test_html_follows_pelaporan_layout():
    html = render_html("laporan_siswa.html", {
        "sekolah": {"nama_sekolah": "SMK NEGERI 1 JOGONALAN", "nama_kepala_sekolah": "Tuti",
                    "nip_kepala_sekolah": "1969"},
        "guru": {"nama": "Budi", "nip": "1980", "email": "", "hp": ""},
        "tempat_tanggal": "Jogonalan, 27 Oktober 2026", "periode": "2026/2027 Ganjil",
        "halaman": [{"siswa": {"nama": "Ana", "nis": "001", "kelas": "XI RPL 1"}, "rows": [
            {"tanggal": "01-10-2026", "jenis": "Pendampingan Akademik", "catatan": "Nilai turun",
             "tindak_lanjut": "Remedial", "status": "Butuh Bantuan"}]}],
    })
    for text in ["LAPORAN GURU WALI", "KONDISI INDIVIDU SISWA BIMBINGAN", "DATA GURU WALI",
                 "DATA SISWA BIMBINGAN", "CATATAN BIMBINGAN", "TINDAK LANJUT", "STATUS BIMBINGAN",
                 "Mengetahui", "Kepala Sekolah", "NIP. 1969", "NIP. 1980",
                 "Jogonalan, 27 Oktober 2026", "Nilai turun", "Butuh Bantuan"]:
        assert text in html, text
    assert "@page" in html and "A4" in html


def test_html_escapes_user_text():
    html = render_html("laporan_siswa.html", {
        "sekolah": {}, "guru": {}, "tempat_tanggal": "", "periode": "",
        "halaman": [{"siswa": {"nama": "<script>alert(1)</script>", "nis": "1", "kelas": "X"},
                     "rows": [{"tanggal": "", "jenis": "", "catatan": "<b>x</b>",
                               "tindak_lanjut": "", "status": ""}]}],
    })
    assert "<script>alert(1)</script>" not in html and "&lt;script&gt;" in html
    assert "<b>x</b>" not in html


async def test_unknown_siswa_returns_404(client):
    assert (await client.get("/api/laporan/siswa/9999.pdf")).status_code == 404


async def test_kelas_without_students_returns_404(client):
    assert (await client.get("/api/laporan/kelas.pdf", params={"kelas": "XII TKJ 9"})).status_code == 404


@needs_browser
async def test_siswa_pdf_is_valid_pdf(client, profil):
    sid = await make_siswa(client, nama="Ana")
    await make_bimbingan(client, sid, status="Butuh Bantuan")
    r = await client.get(f"/api/laporan/siswa/{sid}.pdf")
    assert r.status_code == 200
    assert r.headers["content-type"] == "application/pdf"
    assert r.content[:5] == b"%PDF-"
    assert page_count(r.content) == 1


@needs_browser
async def test_kelas_pdf_one_page_per_student(client, profil):
    for nama in ("Ana", "Budi"):
        sid = await make_siswa(client, nama=nama, kelas="XI RPL 1")
        await make_bimbingan(client, sid)
    await make_siswa(client, nama="Lain", kelas="XI RPL 2")
    r = await client.get("/api/laporan/kelas.pdf", params={"kelas": "XI RPL 1"})
    assert r.status_code == 200 and r.content[:5] == b"%PDF-"
    assert page_count(r.content) == 2


@needs_browser
async def test_jurnal_pdf(client, profil):
    await client.post("/api/jurnal", json={
        "tanggal": "2026-10-03", "waktu": "09:30", "kelompok": "XI RPL 1",
        "fokus": "Pembentukan Karakter", "topik": "Disiplin", "tindak_lanjut": "Teguran",
        "durasi_menit": 30})
    r = await client.get("/api/laporan/jurnal.pdf")
    assert r.status_code == 200 and r.content[:5] == b"%PDF-"


async def test_missing_browser_returns_clear_500(client, profil, monkeypatch):
    from app.config import settings

    sid = await make_siswa(client)
    monkeypatch.setattr(settings, "browser_path", r"C:\tidak\ada\browser.exe")
    r = await client.get(f"/api/laporan/siswa/{sid}.pdf")
    assert r.status_code == 500
    assert r.json()["detail"] == "Browser untuk PDF tidak ditemukan"


def test_falls_back_to_second_browser_when_first_writes_no_pdf(monkeypatch, tmp_path):
    from types import SimpleNamespace

    from app.config import settings
    from app.services import pdf_report

    bad_edge = tmp_path / "msedge.exe"
    good_chrome = tmp_path / "chrome.exe"
    bad_edge.write_bytes(b"x")
    good_chrome.write_bytes(b"x")

    monkeypatch.setattr(settings, "browser_path", "")
    monkeypatch.setattr(pdf_report, "_CANDIDATES", [str(bad_edge), str(good_chrome)])

    def fake_run(cmd, **_kwargs):
        if cmd[0] == str(good_chrome):
            for arg in cmd:
                if arg.startswith("--print-to-pdf="):
                    out_path = arg.split("=", 1)[1]
                    with open(out_path, "wb") as f:
                        f.write(b"%PDF-1.4\n%%EOF")
        return SimpleNamespace(returncode=0, stdout=b"", stderr=b"")

    monkeypatch.setattr(pdf_report.subprocess, "run", fake_run)
    assert pdf_report._print_to_pdf("<h1>Hi</h1>") == b"%PDF-1.4\n%%EOF"


def test_filename_sanitizes_quotes_crlf_and_slashes():
    from app.routers.laporan import _filename

    name = _filename("guru-wali", '2026"\r\nX: 1', "Ganjil/Genap", "xlsx")
    assert '"' not in name
    assert "\r" not in name
    assert "\n" not in name
    assert "/" not in name


@needs_browser
async def test_jurnal_pdf_respects_date_range(client, profil, monkeypatch):
    from app.routers import laporan as laporan_router

    captured = {}
    orig_pdf = laporan_router._pdf_response

    async def spy_pdf(template: str, ctx: dict, filename: str):
        captured["rows"] = ctx["rows"]
        return await orig_pdf(template, ctx, filename)

    monkeypatch.setattr(laporan_router, "_pdf_response", spy_pdf)

    await client.post("/api/jurnal", json={
        "tanggal": "2026-10-01", "waktu": "08:00", "kelompok": "XI RPL 1",
        "fokus": "Pembentukan Karakter", "topik": "Awal Oktober", "tindak_lanjut": "A",
        "durasi_menit": 30})
    await client.post("/api/jurnal", json={
        "tanggal": "2026-10-20", "waktu": "09:00", "kelompok": "XI RPL 1",
        "fokus": "Pembentukan Karakter", "topik": "Akhir Oktober", "tindak_lanjut": "B",
        "durasi_menit": 45})
    r = await client.get("/api/laporan/jurnal.pdf", params={"dari": "2026-10-15", "sampai": "2026-10-25"})
    assert r.status_code == 200 and r.content[:5] == b"%PDF-"
    assert [row["topik"] for row in captured["rows"]] == ["Akhir Oktober"]
