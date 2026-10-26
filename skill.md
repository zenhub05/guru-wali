# skill.md — Keterampilan Proyek

Resep singkat untuk pekerjaan yang berulang di repo ini. Kalau sebuah tugas punya resep di sini,
ikuti resepnya; jangan improvisasi.

---

## 1. Menambah field ke entitas yang sudah ada

1. Tambah kolom di `api/app/models.py`.
2. `cd api && alembic revision --autogenerate -m "add <field> to <table>"`
3. Baca file migrasi yang dihasilkan — pastikan `server_default` ada bila kolom `NOT NULL`
   dan tabel sudah berisi data.
4. `alembic upgrade head`.
5. Tambah field di `api/app/schemas.py`.
6. Tulis test gagal di `api/tests/test_<domain>.py`, lalu implementasi.
7. Tambah field di `web/lib/types.ts`, form, dan kolom tabel.
8. Perbarui `design.md` §8.

## 2. Menambah halaman frontend

1. Buat `web/app/(app)/<nama>/page.tsx`.
2. Tambah entri di `web/components/app-sidebar.tsx`.
3. Tambah tipe response di `web/lib/types.ts`.
4. Ambil data lewat `lib/api.ts`, jangan `fetch` langsung di komponen.
5. Test logika murni (validasi/format) dengan `node --test`; jangan test render.

## 3. Menambah endpoint backend

1. Tulis test gagal di `api/tests/test_<domain>.py` — status code dan bentuk body.
2. Tambah route di `api/app/routers/<domain>.py`.
3. Tambah skema request/response di `api/app/schemas.py`.
4. Daftarkan router di `api/app/main.py` bila file baru.
5. Jalankan test, pastikan lulus, commit.

## 4. Mengubah laporan PDF

1. Edit `api/app/templates/laporan_siswa.html` atau `laporan_kelas.html`.
2. Layout acuan: sheet `PELAPORAN` di workbook sumber.
3. Test yang ada hanya memeriksa PDF valid — tambah test isi bila mengubah struktur tabel.
4. Cek hasil nyata: `curl -o out.pdf http://localhost:8000/api/laporan/siswa/1.pdf` lalu buka.

## 5. Menambah nilai enum

1. Ubah `api/app/enums.py`.
2. Perbarui `CheckConstraint` di model dan buat migrasi.
3. Perbarui daftar di `web/lib/types.ts` dan opsi form.
4. Perbarui `design.md` §8 dan `AGENTS.md`.

## 6. Menjalankan ulang dari nol

```bash
psql -U postgres -h localhost -c "DROP DATABASE guruwali;"    # data hilang
psql -U postgres -h localhost -c "CREATE DATABASE guruwali;"
cd api && .venv/Scripts/python -m alembic upgrade head
```
Hati-hati: `DROP DATABASE` menghapus seluruh data. Backup dulu bila perlu.

## 7. Backup dan restore

```bash
pg_dump -U postgres -h localhost guruwali > backup.sql
psql -U postgres -h localhost guruwali < backup.sql
```
