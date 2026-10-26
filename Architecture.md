# Architecture — Aplikasi Guru Wali

**Dokumen terkait:** `design.md`, `PRD.md`, `docs/superpowers/plans/2026-10-26-guru-wali.md`

---

## 1. Bentuk Sistem

Tiga container di satu mesin, dijalankan lewat Docker Compose.

```
Browser (desktop, 1280px+)
      │  HTTP
      ▼
┌──────────────────┐        ┌──────────────────┐        ┌──────────────┐
│  web             │  REST  │  api             │  SQL   │  db          │
│  Next.js 15      │───────▶│  FastAPI         │───────▶│  PostgreSQL  │
│  :3000           │        │  :8000           │        │  :5432       │
└──────────────────┘        └──────────────────┘        └──────────────┘
                                    │
                                    ├── WeasyPrint  → PDF
                                    ├── openpyxl    → XLSX
                                    └── Jinja2      → HTML template
```

Frontend tidak menyimpan state domain. Semua keputusan (validasi enum, periode, agregasi,
format laporan) ada di backend. Ini disengaja: satu tempat untuk benar, satu tempat untuk diuji.

## 2. Lapisan

### Backend (`api/`)

| Lapisan | File | Tanggung jawab |
|---|---|---|
| Transport | `routers/*.py` | Parsing request, status code, dependency injection |
| Domain | `schemas.py`, `enums.py` | Validasi bentuk dan nilai, kontrak API |
| Persistensi | `models.py`, `db.py` | ORM, sesi async, constraint |
| Layanan | `services/*.py` | Import, ekspor, PDF, seed — logika yang tidak cocok di router |
| Lintas | `auth.py`, `deps.py`, `config.py` | Sesi, dependency bersama, konfigurasi env |

Aturan: router tidak berisi query kompleks; layanan tidak berisi `HTTPException` kecuali
menerjemahkan error domain. Semua akses DB lewat sesi yang di-inject.

### Frontend (`web/`)

| Lapisan | Lokasi | Tanggung jawab |
|---|---|---|
| Rute | `app/(app)/*/page.tsx` | Satu halaman = satu file |
| Komponen domain | `components/*.tsx` | Badge, filter, combobox, picker |
| Komponen UI | `components/ui/` | shadcn, tidak diubah kecuali perlu |
| Akses data | `lib/api.ts` | Fetch + error mapping, satu tempat |
| Tipe | `lib/types.ts` | Cermin dari `schemas.py` |

Server Components dipakai untuk pengambilan data awal; form dan tabel interaktif jadi Client
Component. Tidak ada state global — data diambil per halaman.

## 3. Permukaan API

Semua di bawah prefiks `/api`, JSON kecuali yang disebut lain.

| Grup | Endpoint |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| Pengaturan | `GET/PUT /pengaturan/sekolah`, `/guru`, `/periode` |
| Siswa | `GET/POST /siswa`, `GET/PATCH/DELETE /siswa/{id}`, `GET /siswa/{id}/bimbingan` |
| Bimbingan | `GET/POST /bimbingan`, `PATCH/DELETE /bimbingan/{id}` |
| Jurnal | `GET/POST /jurnal`, `PATCH/DELETE /jurnal/{id}` |
| Bank catatan | `GET/POST /bank-catatan`, `PATCH/DELETE /bank-catatan/{id}` |
| Dashboard | `GET /dashboard` |
| Impor | `POST /impor/preview`, `POST /impor/commit` (multipart) |
| Laporan | `GET /laporan/siswa/{id}.pdf`, `GET /laporan/kelas.pdf`, `GET /laporan/jurnal.pdf`, `GET /laporan/export.xlsx` |
| Sistem | `GET /health` |

Konvensi: daftar mengembalikan `{items, total}`; filter lewat query string dan **opsional** —
tanpa filter berarti seluruh data. 422 untuk validasi, 409 untuk konflik (NIS duplikat),
401 untuk sesi tidak valid.

## 4. Model Data

Tujuh tabel. Relasi hanya satu arah dari catatan ke siswa.

```
sekolah (1)      guru (1)      periode_aktif (1)      bank_catatan (n)
siswa (n) ──1:n──▶ bimbingan (n)
siswa (n) ──1:n──▶ jurnal (n)   [jurnal.siswa_id NULLABLE]
```

Keputusan penting:

- **Tidak ada tabel `users`.** Satu password dari env. Sesi = cookie bertanda tangan HMAC.
- **Tidak ada tabel riwayat kelas.** `siswa.kelas` adalah kelas saat ini.
- **Enum disimpan sebagai teks + CHECK constraint**, bukan tipe enum PostgreSQL. Menambah nilai
  baru cukup mengubah constraint di satu migrasi, tanpa `ALTER TYPE`.
- **Periode menempel di catatan**, bukan di tabel terpisah. Data akumulatif; filter periode
  adalah penyaring, bukan pemisah penyimpanan.

## 5. Alur Data

**Impor Excel:** upload → parse di memori (`openpyxl`, `read_only=True`) → `ImportPreview`
dikembalikan tanpa menulis DB → pengguna konfirmasi → parse ulang + upsert dalam satu transaksi.
Parse dua kali disengaja: mencegah penulisan data yang belum dilihat pengguna.

**Laporan PDF:** query bimbingan sesuai filter → render Jinja2 → `WeasyPrint.HTML(...).write_pdf()`
→ `StreamingResponse`. Tidak ada file sementara di disk.

**Dashboard:** satu endpoint, beberapa query agregat dalam satu sesi. Tidak ada cache — data kecil,
dan nilai yang selalu segar lebih penting daripada 50ms.

## 6. Keamanan

| Permukaan | Penanganan |
|---|---|
| Auth | Password dibandingkan dengan `secrets.compare_digest`; cookie `HttpOnly`, `SameSite=Lax` |
| Sesi | HMAC atas `secret_key`, bukan nilai rahasia itu sendiri |
| SQL | SQLAlchemy parametris, tidak ada string SQL yang dirakit |
| XSS laporan | Autoescape Jinja2 aktif; nama siswa dan catatan tidak pernah ditandai `|safe` |
| Upload | Hanya `.xlsx`, dibaca `read_only`, ukuran dibatasi; file tidak disimpan ke disk |
| CORS | Hanya `http://localhost:3000` |
| Mode terbuka | Bila `APP_PASSWORD` kosong, auth dilewati — hanya untuk laptop pribadi |

## 7. Kegagalan dan Perilaku

| Kondisi | Perilaku |
|---|---|
| DB belum siap saat api start | `depends_on: condition: service_healthy` + retry koneksi di startup |
| Migrasi belum jalan | Container api menjalankan `alembic upgrade head` sebelum server |
| Excel tanpa baris siswa | `siswa_valid = 0` + pesan jelas di `errors`; data sekolah tetap bisa disimpan |
| PDF gagal render | 500 dengan pesan generik; detail di log container, bukan di response |
| Nama siswa sangat panjang | Wrap di tabel, kolom laporan memakai lebar persentase |

## 8. Deployment

```
docker compose up -d --build
  db   → postgres:16-alpine, volume pgdata, healthcheck pg_isready
  api  → build ./api, port 8000, depends_on db healthy
  web  → build ./web, port 3000, NEXT_PUBLIC_API_URL=http://localhost:8000
```

Backup: `docker exec <db> pg_dump -U postgres guruwali > backup.sql`.
Restore: `docker exec -i <db> psql -U postgres guruwali < backup.sql`.

## 9. Yang Sengaja Tidak Ada

- Cache layer (Redis) — data kecil, satu pengguna.
- Antrean pekerjaan — tidak ada tugas latar belakang.
- Observability stack — cukup log container.
- Migrasi otomatis saat ada perubahan skema yang merusak — migrasi ditulis manual.
