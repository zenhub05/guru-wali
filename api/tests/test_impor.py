from io import BytesIO
from pathlib import Path

import openpyxl
import pytest

REAL_FILE = Path(__file__).resolve().parents[2] / "Salinan Apk GURU WALI JOGSA_(New).xlsx"
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


def build_xlsx(students: list[tuple] | None = None, sheet: str = "DATA BASE") -> bytes:
    """Workbook dengan layout yang sama seperti sheet DATA BASE asli."""
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = sheet
    ws["E3"], ws["J3"], ws["K3"], ws["L3"], ws["M3"] = "DATA SEKOLAH", "NO", "NIS", "NAMA SISWA", "KELAS"
    sekolah = [
        ("Nama Sekolah", "SMK NEGERI 1 JOGONALAN"), ("NPSN", "20309692"),
        ("Alamat Sekolah", "Jl. Yogya-Solo No.313 Tegalmas"), ("Kode Pos", "57452"),
        ("Desa / Kelurahan", "Prawatan"), ("Kecamatan", "Jogonalan"),
        ("Kabupaten / Kota", "Klaten"), ("Provinsi", "Jawa Tengah"),
        ("E-mail", "jogonalansmkn1@gmail.com"), ("Nama Kepala Sekolah", "Tuti Mahriah, S.P."),
        ("NIP", "19690920 199303 2 006"),
    ]
    for i, (label, value) in enumerate(sekolah, start=5):
        ws[f"E{i}"], ws[f"F{i}"], ws[f"G{i}"] = label, ":", value
    ws["E20"] = "DATA GURU WALI"
    guru = [("Nama Guru", "Budi Santoso, S.Kom."), ("NIP", "19800101 200501 1 001"),
            ("Email", "budi@example.com"), ("HP/WA", "081234567890")]
    for i, (label, value) in enumerate(guru, start=22):
        ws[f"E{i}"], ws[f"F{i}"], ws[f"G{i}"] = label, ":", value
    for n in range(1, 37):
        ws[f"J{n + 3}"] = float(n)
    for r, (nis, nama, kelas) in enumerate(students or [], start=4):
        ws[f"K{r}"], ws[f"L{r}"], ws[f"M{r}"] = nis, nama, kelas
    buf = BytesIO()
    wb.save(buf)
    return buf.getvalue()


@pytest.fixture
def xlsx_with_students() -> bytes:
    return build_xlsx([(20231.0, "Ana  Lestari", "XI RPL 1"), ("20232", "Muhammad Ma'ruf", "XI RPL 2")])


def upload(data: bytes, name: str = "a.xlsx"):
    return {"file": (name, data, XLSX)}


async def test_parses_school_guru_and_student_rows(client, xlsx_with_students):
    p = (await client.post("/api/impor/preview", files=upload(xlsx_with_students))).json()
    assert p["sekolah"]["nama_sekolah"] == "SMK NEGERI 1 JOGONALAN"
    assert p["sekolah"]["nama_kepala_sekolah"] == "Tuti Mahriah, S.P."
    assert p["sekolah"]["nip_kepala_sekolah"] == "19690920 199303 2 006"
    assert p["guru"]["nama"] == "Budi Santoso, S.Kom."
    assert p["guru"]["nip"] == "19800101 200501 1 001"
    assert p["siswa_valid"] == 2 and p["errors"] == []
    assert p["siswa_skip"] == 34  # baris template bernomor 1-36 tapi NIS/nama kosong
    assert p["sample"][0] == {"nis": "20231", "nama": "Ana Lestari", "kelas": "XI RPL 1"}


async def test_preview_does_not_write(client, xlsx_with_students):
    await client.post("/api/impor/preview", files=upload(xlsx_with_students))
    assert (await client.get("/api/siswa")).json()["total"] == 0


@pytest.mark.skipif(not REAL_FILE.exists(), reason="file sumber tidak ada")
async def test_real_template_reports_zero_students(client):
    p = (await client.post("/api/impor/preview", files=upload(REAL_FILE.read_bytes()))).json()
    assert p["siswa_valid"] == 0
    assert p["sekolah"]["npsn"] == "20309692"
    assert any("0 baris siswa" in e["pesan"] for e in p["errors"])


async def test_half_filled_row_is_error_not_silent(client):
    data = build_xlsx([("1001", "Ana", "XI RPL 1"), ("1002", None, "XI RPL 1"), (None, "Tanpa NIS", "XI RPL 1")])
    p = (await client.post("/api/impor/preview", files=upload(data))).json()
    assert p["siswa_valid"] == 1
    assert sorted(e["baris"] for e in p["errors"]) == [5, 6]


async def test_missing_kelas_is_error(client):
    p = (await client.post("/api/impor/preview", files=upload(build_xlsx([("1001", "Ana", None)])))).json()
    assert p["siswa_valid"] == 0 and any(e["baris"] == 4 for e in p["errors"])


async def test_duplicate_nis_in_file_flagged(client):
    data = build_xlsx([("1001", "Ana", "XI RPL 1"), ("1001", "Ani", "XI RPL 1")])
    p = (await client.post("/api/impor/preview", files=upload(data))).json()
    assert p["siswa_valid"] == 1
    assert p["errors"][0]["baris"] == 5 and "1001" in p["errors"][0]["pesan"]


async def test_missing_sheet_returns_422(client):
    r = await client.post("/api/impor/preview", files=upload(build_xlsx(sheet="Lain")))
    assert r.status_code == 422
    assert "DATA BASE" in r.json()["detail"]


async def test_non_xlsx_rejected(client):
    r = await client.post("/api/impor/preview", files=upload(b"bukan excel", "a.csv"))
    assert r.status_code == 422
    r = await client.post("/api/impor/preview", files=upload(b"bukan excel"))
    assert r.status_code == 422


async def test_commit_is_idempotent(client, xlsx_with_students):
    a = (await client.post("/api/impor/commit", files=upload(xlsx_with_students))).json()
    b = (await client.post("/api/impor/commit", files=upload(xlsx_with_students))).json()
    assert a == {"sekolah_updated": True, "guru_updated": True, "siswa_created": 2, "siswa_updated": 0}
    assert b["siswa_created"] == 0 and b["siswa_updated"] == 2
    assert (await client.get("/api/siswa")).json()["total"] == 2
    assert (await client.get("/api/pengaturan/guru")).json()["hp"] == "081234567890"


async def test_commit_updates_kelas_and_reactivates(client, xlsx_with_students):
    sid = (await client.post("/api/siswa", json={"nis": "20231", "nama": "Ana", "kelas": "X RPL 1"})).json()["id"]
    await client.post("/api/bimbingan", json={
        "siswa_id": sid, "tanggal": "2026-10-01", "jenis": "Pendampingan Akademik",
        "catatan": "x", "tindak_lanjut": "y", "status": "Baik"})
    await client.delete(f"/api/siswa/{sid}")  # soft delete
    await client.post("/api/impor/commit", files=upload(xlsx_with_students))
    s = (await client.get(f"/api/siswa/{sid}")).json()
    assert s["kelas"] == "XI RPL 1" and s["aktif"] is True


@pytest.mark.skipif(not REAL_FILE.exists(), reason="file sumber tidak ada")
async def test_commit_real_template_saves_school_only(client):
    r = (await client.post("/api/impor/commit", files=upload(REAL_FILE.read_bytes()))).json()
    assert r["sekolah_updated"] is True and r["siswa_created"] == 0
    assert r["guru_updated"] is False  # data guru di template masih kosong
    assert (await client.get("/api/pengaturan/sekolah")).json()["kecamatan"] == "Jogonalan"


async def test_download_template_roundtrips(client):
    r = await client.get("/api/impor/template")
    assert r.status_code == 200
    assert r.headers["content-disposition"].startswith("attachment")
    wb = openpyxl.load_workbook(BytesIO(r.content))
    assert wb.sheetnames == ["DATA BASE"]
    ws = wb["DATA BASE"]
    assert [c.value for c in ws[1]] == ["NO", "NIS", "NAMA SISWA", "KELAS"]
    assert ws["A1"].font.bold
    assert ws.freeze_panes == "A2"
    assert ws["A2"].value == 1 and ws["A37"].value == 36
    assert ws["B2"].number_format == "@"
    # header ditemukan oleh parser import
    p = (await client.post("/api/impor/preview", files=upload(r.content, name="template.xlsx"))).json()
    assert p["siswa_valid"] == 0 and p["siswa_skip"] == 36

    # isi 1 baris di template lalu commit ke DB
    ws["B2"], ws["C2"], ws["D2"] = "00123", "Budi Santoso", "XI RPL 1"
    filled = BytesIO()
    wb.save(filled)
    res = await client.post("/api/impor/commit", files=upload(filled.getvalue(), name="isi.xlsx"))
    assert res.status_code == 200
    assert res.json()["siswa_created"] == 1
    siswa = (await client.get("/api/siswa")).json()["items"][0]
    assert siswa["nis"] == "00123" and siswa["nama"] == "Budi Santoso" and siswa["kelas"] == "XI RPL 1"


async def test_template_requires_auth(client_anon):
    assert (await client_anon.get("/api/impor/template")).status_code == 401


async def test_zip_bomb_uncompressed_limit_rejected(client, monkeypatch):
    from app.services import excel_import

    monkeypatch.setattr(excel_import, "MAX_UNCOMPRESSED_BYTES", 100)
    r = await client.post("/api/impor/preview", files=upload(build_xlsx()))
    assert r.status_code == 422
    assert "terlalu besar" in r.json()["detail"].lower()


async def test_overlong_fields_flagged_in_preview_not_500_on_commit(client):
    data = build_xlsx([("1" * 35, "Ana", "XI RPL 1"), ("1002", "Budi", "K" * 60)])
    p = await client.post("/api/impor/preview", files=upload(data))
    assert p.status_code == 200
    body = p.json()
    assert body["siswa_valid"] == 0
    assert len(body["errors"]) >= 2
    c = await client.post("/api/impor/commit", files=upload(data))
    assert c.status_code == 200
    assert c.json()["siswa_created"] == 0
