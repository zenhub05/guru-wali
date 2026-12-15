import base64
from io import BytesIO
import zipfile

import pytest

from app.services.pdf_report import find_browser
from tests.conftest import make_bimbingan, make_siswa

needs_browser = pytest.mark.skipif(find_browser() is None, reason="Edge/Chrome tidak ditemukan")

# 1x1 pixel valid PNG
TINY_PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
)


@pytest.fixture
def upload_dir(tmp_path, monkeypatch):
    from app.routers import foto as foto_router

    monkeypatch.setattr(foto_router, "UPLOAD_DIR", tmp_path)
    return tmp_path


async def test_foto_crud_and_validation(client, client_anon, upload_dir):
    sid = await make_siswa(client, nama="Ana Lestari", kelas="X TJKT 1")

    # Reject non-image
    bad = await client.post(
        "/api/foto",
        data={"kategori": "Kelompok", "keterangan": "Salah"},
        files={"file": ("hack.png", b"not-an-image", "image/png")},
    )
    assert bad.status_code == 422

    # Upload valid Kelompok photo
    r1 = await client.post(
        "/api/foto",
        data={"kategori": "Kelompok", "keterangan": "Bimbingan X TJKT 1"},
        files={"file": ("k1.png", TINY_PNG, "image/png")},
    )
    assert r1.status_code == 201, r1.text
    f1 = r1.json()
    assert f1["kategori"] == "Kelompok"
    assert f1["url"] == f"/api/foto/{f1['id']}/file"

    # Upload valid Individu photo linked to siswa
    r2 = await client.post(
        "/api/foto",
        data={"kategori": "Individu", "siswa_id": str(sid), "keterangan": "Konseling Ana"},
        files={"file": ("i1.png", TINY_PNG, "image/png")},
    )
    assert r2.status_code == 201, r2.text
    f2 = r2.json()
    assert f2["nama_siswa"] == "Ana Lestari"

    # List & filter
    assert len((await client.get("/api/foto")).json()) == 2
    assert len((await client.get("/api/foto", params={"kategori": "Individu"})).json()) == 1

    # Serve file requires auth and returns image bytes with nosniff
    assert (await client_anon.get(f1["url"])).status_code == 401
    img_res = await client.get(f1["url"])
    assert img_res.status_code == 200
    assert img_res.headers["content-type"] == "image/png"
    assert img_res.headers.get("x-content-type-options") == "nosniff"
    assert img_res.content == TINY_PNG

    # Delete removes DB row and file on disk
    assert (await client.delete(f"/api/foto/{f1['id']}")).status_code == 204
    assert (await client.get(f1["url"])).status_code == 404
    assert len((await client.get("/api/foto")).json()) == 1


@needs_browser
async def test_dokumen_pdf_and_docx_include_cover_bimbingan_and_photos(client, upload_dir):
    await client.put(
        "/api/pengaturan/sekolah",
        json={
            "nama_sekolah": "SMK NEGERI 1 JOGONALAN",
            "kecamatan": "Jogonalan",
            "nama_kepala_sekolah": "Tuti Mahriah, S.P.",
            "nip_kepala_sekolah": "19690920 199303 2 006",
        },
    )
    await client.put(
        "/api/pengaturan/guru",
        json={"nama": "Zainal Musthofa, S.Kom", "nip": "19891105 202521 1 027"},
    )
    sid = await make_siswa(client, nama="Rafli Nur Ardiansyah", kelas="X TJKT 1")
    await make_bimbingan(client, sid, status="Perlu Perhatian", tanggal="2026-10-15")
    await client.post(
        "/api/jurnal",
        json={
            "tanggal": "2026-10-16",
            "waktu": "09:00",
            "kelompok": "X TJKT 1",
            "fokus": "Pembentukan Karakter",
            "topik": "Penguatan disiplin",
            "tindak_lanjut": "Monitoring mingguan",
            "durasi_menit": 45,
        },
    )
    await client.post(
        "/api/foto",
        data={"kategori": "Kelompok", "keterangan": "Sesi Kelompok"},
        files={"file": ("k.png", TINY_PNG, "image/png")},
    )
    await client.post(
        "/api/foto",
        data={"kategori": "Individu", "siswa_id": str(sid), "keterangan": "Sesi Rafli"},
        files={"file": ("i.png", TINY_PNG, "image/png")},
    )

    # PDF output
    pdf_res = await client.get("/api/laporan/dokumen.pdf", params={"subjudul": "Triwulan III"})
    assert pdf_res.status_code == 200, pdf_res.text
    assert pdf_res.headers["content-type"] == "application/pdf"
    assert pdf_res.content[:5] == b"%PDF-"

    # DOCX output
    docx_res = await client.get("/api/laporan/dokumen.docx", params={"subjudul": "Triwulan III"})
    assert docx_res.status_code == 200, docx_res.text
    assert "wordprocessingml.document" in docx_res.headers["content-type"]
    with zipfile.ZipFile(BytesIO(docx_res.content)) as z:
        xml = z.read("word/document.xml").decode("utf-8")
        media = [n for n in z.namelist() if n.startswith("word/media/")]
        assert "JURNAL" in xml and "GURU WALI" in xml
        assert "Triwulan III" in xml
        assert "LAMPIRAN A" in xml and "Rafli Nur Ardiansyah" in xml
        assert "LAMPIRAN B" in xml
        assert "DOKUMENTASI BIMBINGAN" in xml
        assert len(media) >= 6  # 5 aset cover + foto dokumentasi
        assert xml.count("a:blip") == 7  # 5 aset cover + 2 foto dokumentasi
