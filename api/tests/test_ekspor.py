from datetime import date, datetime
from io import BytesIO

import openpyxl

from tests.conftest import make_bimbingan, make_siswa

BIMBINGAN_HEADER = [
    "NO", "TANGGAL", "NAMA SISWA", "KELAS", "JENIS BIMBINGAN", "CATATAN BIMBINGAN",
    "TINDAK LANJUT", "STATUS BIMBINGAN", "TAHUN AJARAN", "SEMESTER",
]
JURNAL_HEADER = [
    "NO", "TANGGAL", "WAKTU", "SISWA / KELOMPOK", "FOKUS PENDAMPINGAN", "TOPIK",
    "TINDAK LANJUT", "WAKTU (MENIT)", "TAHUN AJARAN", "SEMESTER",
]


async def _export(client, **params):
    r = await client.get("/api/laporan/export.xlsx", params=params)
    assert r.status_code == 200, r.text
    return r, openpyxl.load_workbook(BytesIO(r.content))


async def test_export_has_two_sheets_with_headers(client):
    r, wb = await _export(client)
    assert r.headers["content-type"].startswith(
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    assert "attachment" in r.headers["content-disposition"]
    assert wb.sheetnames == ["Bimbingan", "Jurnal"]
    assert [c.value for c in wb["Bimbingan"][1]] == BIMBINGAN_HEADER
    assert [c.value for c in wb["Jurnal"][1]] == JURNAL_HEADER
    assert wb["Bimbingan"]["A1"].font.bold
    assert wb["Bimbingan"].freeze_panes == "A2"
    assert wb["Bimbingan"].auto_filter.ref.startswith("A1")


async def test_rows_written_oldest_first_with_real_dates(client):
    sid = await make_siswa(client, nama="Ana", kelas="XI RPL 1")
    await make_bimbingan(client, sid, tanggal="2026-10-02", status="Butuh Bantuan")
    await make_bimbingan(client, sid, tanggal="2026-09-01")
    await client.post("/api/jurnal", json={
        "tanggal": "2026-10-03", "waktu": "09:30", "kelompok": "XI RPL 1",
        "fokus": "Pembentukan Karakter", "topik": "Disiplin", "tindak_lanjut": "Teguran",
        "durasi_menit": 30})
    _, wb = await _export(client)
    b = wb["Bimbingan"]
    assert [c.value for c in b[2]][:4] == [1, datetime(2026, 9, 1), "Ana", "XI RPL 1"]
    assert b["B2"].number_format == "DD-MM-YYYY"
    assert b["H3"].value == "Butuh Bantuan"
    j = wb["Jurnal"]
    assert j["D2"].value == "XI RPL 1" and j["H2"].value == 30


async def test_formula_like_text_is_not_a_formula(client):
    sid = await make_siswa(client, nama="Ana")
    await make_bimbingan(client, sid, catatan="=HYPERLINK(\"http://x\")", tindak_lanjut="+1")
    _, wb = await _export(client)
    b = wb["Bimbingan"]
    assert b["F2"].data_type == "s" and b["F2"].value == "'=HYPERLINK(\"http://x\")"
    assert b["G2"].value == "'+1"


async def test_period_and_date_filters(client):
    sid = await make_siswa(client)
    await make_bimbingan(client, sid, tanggal="2026-03-01", tahun_ajaran="2025/2026", semester="Genap")
    await make_bimbingan(client, sid, tanggal="2026-10-01", tahun_ajaran="2026/2027", semester="Ganjil")
    _, wb = await _export(client, tahun_ajaran="2025/2026", semester="Genap")
    assert wb["Bimbingan"].max_row == 2
    _, wb = await _export(client, dari="2026-10-01", sampai="2026-10-01")
    assert wb["Bimbingan"]["B2"].value.date() == date(2026, 10, 1)


async def test_column_widths_bounded(client):
    sid = await make_siswa(client)
    await make_bimbingan(client, sid, catatan="x" * 500)
    _, wb = await _export(client)
    widths = [d.width for d in wb["Bimbingan"].column_dimensions.values()]
    assert widths and all(10 <= w <= 60 for w in widths)
