# Design — Aplikasi Guru Wali

**Tanggal:** 2026-10-26
**Status:** draft, menunggu persetujuan
**Sumber kebutuhan:** `Salinan Apk GURU WALI JOGSA_(New).xlsx`

---

## 1. Intent dan Kenapa

Guru wali kelas di SMK Negeri 1 Jogonalan saat ini mencatat bimbingan siswa di file Excel
dengan 6 sheet terpisah: `DATA BASE`, `FOTO SISWA`, `INPUT DATA`,
`Catatan Bimbingan Wali Kelas`, `PELAPORAN`, `JURNAL`.

Masalahnya bukan "Excel lambat", tapi **data tidak satu jalur**. Satu siswa punya jejak di
4 tempat berbeda, dan tiap sheet harus disalin manual. Akibatnya:

- Nama siswa diketik ulang di tiap sheet (rawan beda ejaan, rawan salah pilih).
- Riwayat bimbingan seorang siswa tidak bisa dilihat sebagai satu cerita.
- Laporan akhir semester disusun ulang dari nol, padahal datanya sudah ada.
- Bank catatan bimbingan (topik + tindak lanjut) hanya bisa dipakai dengan copy-paste.
- Tidak ada angka ringkas: berapa siswa "Butuh Bantuan", siapa yang belum pernah dibimbing.

Aplikasi ini menggantinya dengan **satu jalur data**: siswa diimpor sekali, semua bimbingan
dan jurnal menempel ke siswa itu, laporan dibuat dari data yang sama tanpa pengetikan ulang.

## 2. Pengguna

**Satu orang: guru wali itu sendiri.** Bukan multi-user, bukan multi-sekolah, bukan admin panel.
Konsekuensi: tidak ada manajemen peran, tidak ada kolaborasi, tidak ada audit per-user.

Guru memegang **2 kelas dalam 1 jurusan**. Kedua kelas dikelola di aplikasi yang sama,
dibedakan lewat filter kelas, bukan lewat akun terpisah.

Data **akumulatif lintas tahun ajaran dan semester** — tidak ada reset. Karena itu setiap
catatan bimbingan dan jurnal membawa `tahun_ajaran` + `semester` miliknya sendiri, dan
aplikasi punya satu "periode aktif" yang dipakai sebagai nilai awal form dan filter.

## 3. Goals

1. Satu sumber data siswa — impor sekali dari Excel, tidak diketik ulang.
2. Input bimbingan < 30 detik per catatan, dropdown dari data yang sudah ada.
3. Riwayat per siswa tampil sebagai timeline, bukan baris tabel terpisah.
4. Jurnal guru wali tersimpan (tanggal, waktu, fokus, topik, tindak lanjut, durasi).
5. Bank catatan bimbingan bisa dipakai ulang saat mengisi form.
6. Laporan per siswa siap cetak, format mengikuti sheet `PELAPORAN` termasuk blok tanda tangan.
7. Ekspor PDF dan Excel.
8. Dashboard dengan angka ringkas dan tren.

## 4. Non-Goals

- Aplikasi mobile / responsive phone. **Desktop-only**, min-width 1280px.
- Multi-user, login banyak akun, role admin/guru/kepala sekolah.
- Sinkronisasi cloud, akses dari luar laptop.
- Absensi, nilai rapor, jadwal pelajaran, keuangan.
- Integrasi Dapodik / API sekolah.
- Notifikasi WhatsApp/email.
- Foto siswa (sheet `FOTO SISWA` ada di Excel, tapi kosong dan bukan kebutuhan inti —
  lihat §10 keputusan terbuka).

## 5. Anti-Goals

Proyek ini gagal walaupun teknisnya jalan, kalau:

- Guru tetap harus mengetik nama siswa secara manual di lebih dari satu tempat.
- Membuat satu catatan bimbingan butuh lebih banyak klik daripada menulis di Excel.
- Laporan yang dihasilkan harus diedit ulang di Word sebelum dicetak.
- Aplikasi butuh koneksi internet untuk berfungsi.

## 6. Constraints

| Aspek | Keputusan |
|---|---|
| Deployment | Lokal, satu laptop, native Windows (tanpa Docker/WSL). API `:8000`, web `localhost:3000` |
| Internet | Tidak dibutuhkan setelah dependency terpasang |
| OS target | Windows 11 |
| Data | PostgreSQL 17 sebagai service Windows (`postgresql-x64-17`), database `guruwali` |
| Bahasa UI | Indonesia |
| Zona waktu | Asia/Jakarta |

## 7. Tech Stack

| Layer | Pilihan |
|---|---|
| Frontend | Next.js 15 (App Router), TypeScript, TailwindCSS v4, shadcn/ui, Recharts, TanStack Table |
| Backend | FastAPI, Python 3.12, SQLAlchemy 2 (async), Alembic, Pydantic v2 |
| Database | PostgreSQL 17 (winget tidak menyediakan 16; fitur yang dipakai sama) |
| Auth | Satu password lokal, cookie session HttpOnly, `SECRET_KEY` dari `.env` |
| PDF | Template Jinja2 → HTML → Microsoft Edge / Chrome headless `--print-to-pdf` |
| Word (.docx) | `python-docx` (dokumen lengkap: cover, lampiran bimbingan, dokumentasi foto) |
| Excel | openpyxl (import + export) |
| Menjalankan | Python 3.12 venv (`api/.venv`) + `uvicorn`; Node.js + `npm` untuk web |

## 8. Model Data

```
sekolah (singleton, 1 baris)
  id, nama_sekolah, npsn, alamat, kode_pos, desa, kecamatan,
  kabupaten, provinsi, email, nama_kepala_sekolah, nip_kepala_sekolah

guru (singleton, 1 baris)
  id, nama, nip, email, hp, jabatan, unit_kerja

siswa
  id, nis (unique), nama, kelas, aktif (bool), created_at
  index: (kelas), (nama)

bimbingan
  id, siswa_id → siswa, tanggal (date),
  tahun_ajaran (text, mis. "2025/2026"), semester (enum: Ganjil|Genap),
  jenis (enum), catatan (text), tindak_lanjut (text),
  status (enum), created_at, updated_at
  index: (siswa_id, tanggal desc), (tanggal desc), (status),
         (tahun_ajaran, semester)

jurnal
  id, tanggal (date), waktu (time),
  tahun_ajaran (text), semester (enum: Ganjil|Genap),
  siswa_id → siswa NULLABLE,  -- null = kelompok / umum
  kelompok (text nullable),   -- diisi kalau bukan per-siswa
  fokus (enum), topik (text), tindak_lanjut (text),
  durasi_menit (int), created_at
  index: (tanggal desc), (tahun_ajaran, semester)

bank_catatan
  id, kategori (enum), topik (text), tindak_lanjut (text), urutan (int)

periode_aktif (singleton, 1 baris)
  id, tahun_ajaran (text), semester (enum: Ganjil|Genap)

foto_bimbingan
  id, kategori (enum: Kelompok|Individu), siswa_id → siswa NULLABLE,
  tahun_ajaran (text), semester (enum: Ganjil|Genap),
  keterangan (text), file_path (text), created_at
  index: (tahun_ajaran, semester), (kategori)
```

`periode_aktif` mengisi nilai awal `tahun_ajaran`/`semester` di form dan menjadi filter
default di dashboard serta laporan. Nilainya bisa diubah kapan saja dari Pengaturan.

### Enum

`jenis_bimbingan`: `Pendampingan Akademik`, `Pengembangan Kompetensi`,
`Pengembangan Keterampilan`, `Pembentukan Karakter`

`status_bimbingan`: `Baik`, `Perlu Perhatian`, `Butuh Bantuan`

Ketiga nilai ini diambil persis dari data validation Excel (`INPUT DATA!F7`, `INPUT DATA!I7`,
`JURNAL!G16`) supaya tidak ada perubahan istilah.

## 9. Layar

Desktop-first, sidebar kiri + area konten. Sidebar: Dashboard, Siswa, Bimbingan, Jurnal,
Bank Catatan, Laporan, Pengaturan.

**1. Login** — satu field password. Kalau `APP_PASSWORD` belum diset di `.env`, login dilewati
(mode lokal tanpa proteksi).

**2. Dashboard**
- Filter atas: tahun ajaran + semester (default dari `periode_aktif`) dan kelas.
- Kartu: total siswa, total bimbingan periode ini, siswa "Butuh Bantuan", siswa belum pernah dibimbing.
- Bar chart: distribusi status bimbingan.
- Line chart: jumlah bimbingan per bulan (12 bulan terakhir).
- Donut: distribusi jenis bimbingan.
- Tabel: 5 siswa terakhir dibimbing + 5 siswa paling butuh perhatian.

**3. Siswa**
- Tabel: NIS, nama, kelas, jumlah bimbingan, status terakhir. Cari + filter kelas + filter status.
- Detail siswa: profil ringkas + timeline bimbingan (tanggal, jenis, catatan, tindak lanjut, status)
  + tombol "Tambah Bimbingan" (form terisi siswa otomatis) + tombol "Cetak Laporan".

**4. Bimbingan (Input Data)**
- Form: tanggal (default hari ini), siswa (combobox cari), jenis (select), catatan (textarea,
  tombol "ambil dari bank catatan"), tindak lanjut (textarea), status (radio 3 pilihan).
- Tabel riwayat di bawah form: filter tanggal range, jenis, status, siswa. Aksi edit/hapus.

**5. Jurnal**
- Form: tanggal, waktu, siswa (opsional) atau kelompok, fokus, topik, tindak lanjut, durasi menit.
- Tabel jurnal per bulan, bisa dicetak sebagai satu halaman.

**6. Bank Catatan**
- Dua kolom sesuai sheet `Catatan Bimbingan Wali Kelas`: kiri topik, kanan tindak lanjut,
  dikelompokkan per kategori.
- CRUD. Tombol "pakai" mengisi form bimbingan.

**7. Laporan**
- Tab 1 — Cetak Laporan & Ekspor: pilih cakupan (satu siswa / semua siswa di kelas / jurnal / dokumen lengkap dengan cover + lampiran A & B + foto bimbingan), tahun ajaran + semester, dan rentang tanggal opsional → preview PDF / unduh PDF / unduh Word (`.docx`) / ekspor Excel.
- Tab 2 — Dokumentasi Foto: upload foto kegiatan bimbingan kategori `Kelompok` atau `Individu` (opsional tautkan ke siswa + keterangan) untuk dilampirkan otomatis di dokumen lengkap.

**8. Pengaturan**
- Data sekolah, data guru wali (form).
- Periode aktif: tahun ajaran + semester (dipakai sebagai nilai awal form dan filter).
- Import Excel: upload `.xlsx` → preview hasil parsing → konfirmasi → simpan.
- Ganti password.

## 10. Import Excel

Sumber: sheet `DATA BASE`.
- Data sekolah: sel `G5`–`G15` (label di kolom E).
- Data guru wali: label di `E22`–`E25`, nilai di `G22`–`G25`.
- Data siswa: kolom `J` (NO), `K` (NIS), `L` (NAMA SISWA), `M` (KELAS), mulai baris 4.

Aturan:
- Baris tanpa NIS **dan** tanpa nama dilewati (template Excel saat ini kosong di bagian siswa).
- NIS duplikat → update, bukan gagal.
- File di-parse di backend, hasilnya dikembalikan sebagai preview (jumlah baris valid/skip/error),
  baru disimpan setelah dikonfirmasi.
- Format kolom divalidasi; kalau header tidak cocok, tampilkan pesan jelas, jangan menebak.

## 11. Ekspor

**PDF** — template Jinja2 dirender ke HTML, lalu dicetak oleh Microsoft Edge headless
(`--print-to-pdf`). Ukuran A4 lewat CSS `@page`, margin 2cm, font serif untuk badan laporan
(mengikuti nuansa dokumen resmi sekolah). Path Edge bisa diganti lewat env `BROWSER_PATH`
(misalnya ke Chrome) bila Edge tidak ada.
**Excel** — openpyxl, satu workbook dengan sheet `Bimbingan` dan `Jurnal`, header tebal,
kolom auto-width, filter otomatis di baris header.

## 12. Design Language

- Netral, tenang, tidak ramai — ini alat kerja administratif, bukan produk marketing.
- Palet: slate untuk teks/netral, satu aksen biru tua `#1e40af` untuk aksi utama.
  Status pakai warna semantik: `Baik` hijau, `Perlu Perhatian` amber, `Butuh Bantuan` merah.
- Tipografi: Inter untuk UI, serif (Lora) hanya di dokumen laporan cetak.
- Kepadatan: tabel padat (row height 40px), form satu kolom maks 720px.
- Tanpa animasi dekoratif. Transisi hanya untuk hover/focus.

## 13. Yang Diserahkan ke Builder

- Struktur folder dan penamaan internal.
- Pemilihan komponen shadcn/ui mana yang dipakai.
- Detail query SQL, bentuk DTO, dan strategi cache.
- Isi seed data bank catatan (ambil dari sheet `Catatan Bimbingan Wali Kelas`, 2 kategori × 7 entri).
- Struktur test dan cakupannya.

## 14. Keputusan yang Sudah Diambil

1. **Cakupan kelas** — 2 kelas, 1 jurusan, dikelola dalam satu aplikasi. Filter kelas ada di
   daftar siswa, riwayat bimbingan, dashboard, dan laporan.
2. **Tahun ajaran & semester** — data akumulatif. Setiap bimbingan dan jurnal menyimpan
   `tahun_ajaran` + `semester`; ada `periode_aktif` sebagai nilai awal form dan filter default.
3. **Foto siswa** — tidak diimplementasikan di versi pertama. Sheet `FOTO SISWA` di Excel kosong.
   Kalau nanti perlu: tambah kolom `foto_path` + upload di detail siswa.
4. **Auth** — satu password sederhana lewat `APP_PASSWORD` di `.env`. Kalau tidak diset,
   login dilewati.
5. **Cetak laporan massal** — layar Laporan menyediakan pilihan "satu siswa" atau "semua siswa
   di kelas terpilih", keduanya menghasilkan PDF.

### Catatan builder (keputusan saya, bukan keputusan Anda)

- **Riwayat kelas siswa tidak disimpan sebagai tabel terpisah.** `siswa.kelas` menyimpan kelas
  saat ini. Kalau nanti siswa naik kelas dan riwayat per-kelas per-tahun dibutuhkan untuk laporan,
  tambahkan tabel `siswa_kelas` (siswa_id, tahun_ajaran, kelas). Untuk sekarang tidak perlu.
- **Status "terakhir" pada daftar siswa** = status dari bimbingan dengan `tanggal` terbesar.
  Siswa tanpa bimbingan ditampilkan sebagai "Belum Dibimbing".
- **Urutan "paling butuh perhatian"** = siswa dengan status terakhir `Butuh Bantuan` lebih dulu,
  lalu `Perlu Perhatian`, diurutkan dari tanggal bimbingan terlama (yang paling lama tidak tersentuh).

---

## 15. Ukuran Pekerjaan

Proyek dengan dokumen desain tertulis. Setelah dokumen ini disetujui, langkah berikutnya
adalah rencana implementasi (`todo.md` + `workflow.md`), lalu pembangunan.
