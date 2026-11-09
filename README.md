# Aplikasi Guru Wali — SMK Negeri 1 Jogonalan

Aplikasi desktop-lokal untuk satu guru wali dalam mengelola bimbingan siswa, jurnal pendampingan, bank catatan, serta pencetakan laporan resmi (PDF dan Excel). Dirancang menggantikan format Excel manual dengan sistem yang konsisten, cepat, dan offline-first.

---

## Arsitektur Singkat

Tiga proses berjalan native di satu komputer Windows:

- **Frontend:** Next.js 15 (React 19, Tailwind CSS, Lucide icons, Recharts) di port `3000`.
- **Backend:** FastAPI (Python 3.12, async SQLAlchemy, Alembic, Jinja2, openpyxl) di port `8000`.
- **Database:** PostgreSQL 17 di port `5432`.
- **PDF Engine:** Microsoft Edge headless (`--print-to-pdf`) untuk menghasilkan PDF berstandar cetak A4.

---

## Prasyarat Sistem

1. **Sistem Operasi:** Windows 10/11 (Desktop, resolusi layar minimal 1280px).
2. **Python:** 3.12+ (disertai `pip` dan `venv`).
3. **Node.js:** 20+ atau 22+ (disertai `npm`).
4. **PostgreSQL:** Versi 17 (dapat berjalan sebagai Service Windows atau via Docker).
5. **Browser:** Microsoft Edge (bawaan Windows) untuk rendering PDF.

---

## Panduan Instalasi & Setup

### 1. Konfigurasi Lingkungan (.env)

Salin `.env.example` ke `api/.env`:

```bash
cp .env.example api/.env
```

Sesuaikan variabel di `api/.env`:
- `DATABASE_URL`: URL koneksi database PostgreSQL (default: `postgresql+asyncpg://postgres:postgres@localhost:5432/guruwali`).
- `APP_PASSWORD`: Password masuk aplikasi (kosongkan jika tanpa proteksi login).
- `SECRET_KEY`: String acak untuk tanda tangan cookie sesi.
- `NEXT_PUBLIC_API_URL`: `http://localhost:8000` (untuk frontend).

### 2. Database

Pastikan PostgreSQL berjalan dan database `guruwali` serta `guruwali_test` telah dibuat:

```sql
CREATE DATABASE guruwali;
CREATE DATABASE guruwali_test;
```

*Alternatif via Docker Compose:*
```bash
docker compose up -d
```

### 3. Backend (FastAPI)

```bash
cd api
python -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]"
alembic upgrade head
```

### 4. Frontend (Next.js)

```bash
cd web
npm install
```

---

## Menjalankan Aplikasi

Buka dua terminal:

**Terminal 1 — Backend:**
```bash
cd api
.venv\Scripts\python -m uvicorn app.main:app --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd web
npm run dev
```

Buka peramban di: **`http://localhost:3000`**

---

## Alur Penggunaan Pertama

1. **Login:** Masukkan password sesuai konfigurasi `APP_PASSWORD` di `.env` (otomatis login jika password dikosongkan).
2. **Pengaturan Awal (`/pengaturan`):**
   - Lengkapi Data Sekolah (Nama Sekolah, Alamat, Nama & NIP Kepala Sekolah).
   - Lengkapi Data Guru Wali (Nama, NIP, Kontak).
   - Tetapkan Periode Aktif (Tahun Ajaran misal `2026/2027` dan Semester `Ganjil`).
   - Impor data awal siswa dari file Excel template (`Salinan Apk GURU WALI JOGSA_(New).xlsx` pada sheet `DATA BASE`).
3. **Data Siswa (`/siswa`):**
   - Periksa daftar siswa per kelas, cari berdasarkan nama atau NIS.
   - Lihat detail rekam jejak bimbingan siswa per semester.
4. **Catatan Bimbingan (`/bimbingan`):**
   - Tambah catatan bimbingan baru dengan memilih siswa, jenis bimbingan, catatan, dan status (`Baik`, `Perlu Perhatian`, `Butuh Bantuan`).
   - Gunakan fitur pilih cepat dari Bank Catatan bawaan.
5. **Jurnal Guru Wali (`/jurnal`):**
   - Catat kegiatan pendampingan individu maupun kelompok/kelas beserta durasi menit.
6. **Laporan & Ekspor (`/laporan`):**
   - Pratinjau dan unduh Laporan PDF per Siswa (format cetak resmi SMK Negeri 1 Jogonalan).
   - Unduh Laporan PDF per Kelas atau Jurnal PDF per periode.
   - Ekspor seluruh rekap data bimbingan dan jurnal ke spreadsheet Excel (`.xlsx`).

---

## Pengujian (Testing)

### Seluruh Test Backend (pytest)
```bash
cd api
.venv\Scripts\python -m pytest -v
```

### Seluruh Test Frontend (node --test)
```bash
cd web
npm test
```

### Test End-to-End Perjalanan Penuh
```bash
cd api
.venv\Scripts\python -m pytest tests/test_e2e.py -v
```

---

## Backup & Pemeliharaan Data

Untuk mencadangkan seluruh data:
```bash
pg_dump -U postgres -d guruwali -F c -f backup_guruwali.dump
```

Untuk memulihkan data:
```bash
pg_restore -U postgres -d guruwali -c backup_guruwali.dump
```

