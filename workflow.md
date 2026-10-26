# workflow.md — Alur Kerja Pengembangan

## 1. Siklus per task

Setiap task dari `docs/superpowers/plans/2026-10-26-guru-wali.md` dikerjakan dalam lima langkah:

```
1. Tulis test yang gagal
2. Jalankan, lihat gagal karena alasan yang benar
3. Implementasi minimal sampai lulus
4. Jalankan test, tunjukkan output
5. Commit
```

Tidak ada langkah "nanti saya test". Test ditulis sebelum kode, tanpa kecuali.

## 2. Urutan kerja

Task dikerjakan berurutan 1 → 20. Alasannya ketergantungan interface: Task 5 memakai
`get_or_create_periode` dari Task 4; Task 13 ke atas memakai seluruh endpoint backend.
Mengerjakan frontend lebih dulu berarti menebak bentuk response.

Kalau harus menyimpang dari urutan, backend lebih dulu, frontend menyusul.

## 3. Definisi "selesai"

Sebuah task selesai bila:

- Test baru lulus, dan test lama masih lulus (`pytest -v` penuh).
- Tidak ada `TODO` atau `pass` yang tertinggal di kode produksi.
- Perubahan tercatat di commit dengan pesan yang menjelaskan *kenapa*, bukan *apa*.
- Bila mengubah perilaku yang terdokumentasi, `design.md` ikut diperbarui.

## 4. Konvensi commit

```
feat: <ringkasan>      fitur baru
fix: <ringkasan>       perbaikan bug
test: <ringkasan>      test saja
docs: <ringkasan>      dokumen saja
chore: <ringkasan>     tooling, dependency
```

Satu commit = satu task. Jangan menggabungkan dua task dalam satu commit.

## 5. Cabang

- `main` selalu bisa dijalankan.
- Kerja fitur di cabang `feat/<nama>`.
- Merge ke `main` hanya setelah seluruh test lulus.

## 6. Review

Sebelum merge, periksa lima hal ini:

1. Apakah ada data yang bisa hilang? (delete tanpa konfirmasi, migrasi tanpa default)
2. Apakah filter periode bisa menyembunyikan data lama?
3. Apakah input pengguna di-escape di PDF dan tabel?
4. Apakah test baru benar-benar gagal tanpa implementasinya?
5. Apakah ada dependency baru yang sebenarnya tidak perlu?

## 7. Rilis

```bash
cd api && .venv/Scripts/python -m pip install -e ".[dev]" && .venv/Scripts/python -m alembic upgrade head
cd web && npm ci && npm run build && npm start
```
Lalu jalankan daftar Kriteria Penerimaan di `PRD.md` §8 secara manual dari browser.
Bila satu langkah gagal, rilis ditahan.

## 8. Setelah rilis

Backup pertama segera setelah import data awal:

```bash
pg_dump -U postgres -h localhost guruwali > backup-$(date +%F).sql
```
Simpan di luar folder proyek.
