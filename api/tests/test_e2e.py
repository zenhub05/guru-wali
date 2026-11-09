import pytest
from app.services.pdf_report import find_browser
from tests.test_impor import upload, xlsx_with_students

needs_browser = pytest.mark.skipif(find_browser() is None, reason="Edge/Chrome tidak ditemukan")


async def test_full_user_journey(client, xlsx_with_students):
    # 1. Setup profile data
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
        json={"nama": "Budi Santoso, S.Kom.", "nip": "19800101 200501 1 001"},
    )
    await client.put(
        "/api/pengaturan/periode",
        json={"tahun_ajaran": "2026/2027", "semester": "Ganjil"},
    )

    # 2. Import Excel
    impor_res = await client.post("/api/impor/commit", files=upload(xlsx_with_students))
    assert impor_res.status_code == 200
    impor_data = impor_res.json()
    assert impor_data["siswa_created"] == 2

    # 3. Retrieve students
    siswa_res = await client.get("/api/siswa")
    assert siswa_res.status_code == 200
    siswa_items = siswa_res.json()["items"]
    assert len(siswa_items) == 2
    siswa1 = next(s for s in siswa_items if s["nama"] == "Ana Lestari")
    siswa2 = next(s for s in siswa_items if s["nama"] == "Muhammad Ma'ruf")

    # 4. Create bimbingan for student 1
    bim1 = await client.post(
        "/api/bimbingan",
        json={
            "siswa_id": siswa1["id"],
            "tanggal": "2026-10-20",
            "jenis": "Pendampingan Akademik",
            "catatan": "Nilai produktif menurun drastis",
            "tindak_lanjut": "Remedial dan konsultasi materi",
            "status": "Butuh Bantuan",
        },
    )
    assert bim1.status_code == 201

    # 5. Create bimbingan for student 2
    bim2 = await client.post(
        "/api/bimbingan",
        json={
            "siswa_id": siswa2["id"],
            "tanggal": "2026-10-21",
            "jenis": "Pengembangan Kompetensi",
            "catatan": "Aktif di kelas dan berprestasi",
            "tindak_lanjut": "Diikutkan lomba LKS",
            "status": "Baik",
        },
    )
    assert bim2.status_code == 201

    # 6. Create jurnal entry
    jur = await client.post(
        "/api/jurnal",
        json={
            "tanggal": "2026-10-22",
            "waktu": "08:30",
            "siswa_id": siswa1["id"],
            "fokus": "Pendampingan Akademik",
            "topik": "Evaluasi remedi nilai",
            "tindak_lanjut": "Siswa sepakat target remedi",
            "durasi_menit": 45,
        },
    )
    assert jur.status_code == 201

    # 7. Check Dashboard metrics
    dash_res = await client.get("/api/dashboard")
    assert dash_res.status_code == 200
    dash = dash_res.json()
    assert dash["total_siswa"] == 2
    assert dash["total_bimbingan"] == 2
    assert dash["butuh_bantuan"] == 1
    assert dash["belum_dibimbing"] == 0
    assert len(dash["perlu_perhatian"]) == 1
    assert dash["perlu_perhatian"][0]["nama"] == "Ana Lestari"
    assert dash["status_dist"]["Butuh Bantuan"] == 1
    assert dash["status_dist"]["Baik"] == 1

    # 8. Check PDF generation (if browser available)
    if find_browser():
        pdf_res = await client.get(f"/api/laporan/siswa/{siswa1['id']}.pdf")
        assert pdf_res.status_code == 200
        assert pdf_res.headers["content-type"] == "application/pdf"
        assert pdf_res.content[:5] == b"%PDF-"

        kelas_pdf = await client.get("/api/laporan/kelas.pdf", params={"kelas": "XI RPL 1"})
        assert kelas_pdf.status_code == 200
        assert kelas_pdf.content[:5] == b"%PDF-"

        jurnal_pdf = await client.get("/api/laporan/jurnal.pdf")
        assert jurnal_pdf.status_code == 200
        assert jurnal_pdf.content[:5] == b"%PDF-"

    # 9. Check Excel Export
    excel_res = await client.get("/api/laporan/export.xlsx")
    assert excel_res.status_code == 200
    assert "application/vnd.openxmlformats" in excel_res.headers["content-type"]

    # 10. Change active period and verify data persistence & filtering
    await client.put(
        "/api/pengaturan/periode",
        json={"tahun_ajaran": "2026/2027", "semester": "Genap"},
    )
    # Filter by previous period
    dash_prev = await client.get(
        "/api/dashboard",
        params={"tahun_ajaran": "2026/2027", "semester": "Ganjil"},
    )
    assert dash_prev.json()["total_bimbingan"] == 2

    # Filter by new period (no bimbingan yet)
    dash_new = await client.get(
        "/api/dashboard",
        params={"tahun_ajaran": "2026/2027", "semester": "Genap"},
    )
    assert dash_new.json()["total_bimbingan"] == 0
