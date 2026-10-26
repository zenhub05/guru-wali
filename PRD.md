# PRD — Aplikasi Guru Wali

**Versi:** 1.0
**Tanggal:** 2026-10-26
**Pemilik produk:** Guru Wali SMK Negeri 1 Jogonalan
**Dokumen terkait:** `design.md`, `Architecture.md`, `todo.md`

---

## 1. Ringkasan

Aplikasi desktop-lokal untuk satu guru wali mengelola bimbingan siswa, jurnal pendampingan, dan
laporan cetak. Menggantikan workbook Excel 6-sheet yang memaksa penyalinan data manual antar sheet.

## 2. Masalah

Workbook Excel menaruh data siswa, bimbingan, jurnal, bank catatan, dan laporan di sheet terpisah.
Konsekuensi yang dirasakan pengguna:

| Masalah | Dampak |
|---|---|
| Nama siswa diketik ulang di tiap sheet | Salah ketik, siswa terlewat, data tidak konsisten |
| Riwayat satu siswa tersebar | Tidak bisa melihat perkembangan siswa sebagai satu cerita |
| Laporan disusun ulang tiap semester | Berjam-jam kerja yang seharusnya nol |
| Bank catatan hanya bisa copy-paste | Topik bagus tidak terpakai konsisten |
| Tidak ada angka ringkas | Siswa berisiko tidak terpantau |

## 3. Pengguna

Satu orang: guru wali. Memegang 2 kelas dalam 1 jurusan. Tidak ada pengguna lain, tidak ada admin.

## 4. Tujuan Produk

1. Menjadi satu-satunya tempat data bimbingan disimpan.
2. Memotong waktu membuat catatan bimbingan menjadi di bawah 30 detik.
3. Menghasilkan laporan siap cetak tanpa editing tambahan.
4. Menyimpan riwayat lintas tahun ajaran tanpa kehilangan data lama.

## 5. Ruang Lingkup

### Termasuk

- Data sekolah, data guru wali, data siswa (impor dari Excel).
- Pencatatan bimbingan: tanggal, siswa, jenis, catatan, tindak lanjut, status.
- Jurnal guru wali: tanggal, waktu, siswa/kelompok, fokus, topik, tindak lanjut, durasi.
- Bank catatan bimbingan (40 entri bawaan, bisa diubah).
- Dashboard ringkas dengan grafik.
- Laporan PDF per siswa dan per kelas.
- Ekspor Excel untuk bimbingan dan jurnal.
- Periode aktif (tahun ajaran + semester) dan filter periode.
- Auth satu password (opsional, lewat env).

### Tidak termasuk

- Absensi, nilai rapor, jadwal pelajaran.
- Multi-user, role, kolaborasi.
- Versi mobile.
- Sinkronisasi cloud.
- Foto siswa.
- Integrasi Dapodik atau API sekolah.
- Notifikasi eksternal.

## 6. Kebutuhan Fungsional

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-01 | Impor data sekolah, guru, dan siswa dari file `.xlsx` dengan pratinjau sebelum simpan | Wajib |
| F-02 | CRUD siswa dengan pencarian nama/NIS dan filter kelas | Wajib |
| F-03 | CRUD bimbingan dengan 4 jenis dan 3 status sesuai Excel | Wajib |
| F-04 | Setiap catatan bimbingan menyimpan tahun ajaran dan semester | Wajib |
| F-05 | Riwayat bimbingan per siswa tampil sebagai timeline | Wajib |
| F-06 | CRUD jurnal dengan mode per siswa atau kelompok | Wajib |
| F-07 | Bank catatan 40 entri, terkelompok 4 kategori, bisa dipakai saat mengisi form | Wajib |
| F-08 | Dashboard: 4 kartu, 3 grafik, 2 tabel | Wajib |
| F-09 | Laporan PDF per siswa mengikuti layout sheet `PELAPORAN` termasuk blok tanda tangan | Wajib |
| F-10 | Laporan PDF per kelas | Wajib |
| F-11 | Ekspor Excel bimbingan + jurnal | Wajib |
| F-12 | Pengaturan periode aktif | Wajib |
| F-13 | Login satu password, bisa dimatikan lewat env kosong | Wajib |
| F-14 | Cetak jurnal per bulan | Sebaiknya |

## 7. Kebutuhan Non-Fungsional

| Aspek | Target |
|---|---|
| Waktu muat halaman | < 1 detik pada data 100 siswa / 2.000 bimbingan |
| Waktu buat PDF satu siswa | < 2 detik |
| Offline | Berfungsi penuh tanpa internet setelah image ter-pull |
| Data | Persisten di PostgreSQL 17 (service Windows), bertahan setelah aplikasi/laptop dimatikan |
| Ukuran layar | Optimal 1280px ke atas |
| Bahasa | Indonesia, istilah enum tidak diterjemahkan |
| Keamanan | Cookie sesi HttpOnly, password tidak disimpan di kode |

## 8. Kriteria Penerimaan

Rilis dianggap selesai bila seluruh alur ini berjalan tanpa langkah manual di luar aplikasi:

1. Import file Excel → siswa muncul di daftar dengan kelas yang benar.
2. Tambah bimbingan untuk siswa → muncul di timeline siswa dan di dashboard.
3. Ganti periode aktif → data periode lama tetap ada dan bisa difilter.
4. Buka laporan siswa → PDF berisi data sekolah, guru, siswa, tabel bimbingan, blok tanda tangan.
5. Ekspor Excel → dua sheet dengan header yang sama seperti laporan cetak.
6. Hentikan `uvicorn` dan `npm run dev`, nyalakan lagi → semua data masih ada.

## 9. Metrik Keberhasilan

- Waktu membuat satu catatan bimbingan turun dari (menebak: 2-3 menit di Excel) menjadi < 30 detik.
- Waktu menyusun laporan akhir semester turun dari berjam-jam menjadi < 5 menit.
- Nol pengetikan ulang nama siswa setelah import pertama.

## 10. Risiko

| Risiko | Mitigasi |
|---|---|
| Format Excel berubah / header bergeser | Import memvalidasi header dan melaporkan error per baris, tidak menebak |
| Data hilang karena laptop rusak | Dokumentasikan `pg_dump` di README; siapkan perintah backup |
| Pengguna lupa password | Password dari `.env`, bisa diganti dengan edit file lalu restart |
| PDF tidak sesuai format sekolah | Template mengikuti layout sheet `PELAPORAN`, mudah disesuaikan di satu file HTML |

## 11. Rilis

Satu rilis awal (v1.0) mencakup seluruh kebutuhan Wajib. Tidak ada rencana bertahap — lingkupnya
sudah kecil dan saling bergantung.
