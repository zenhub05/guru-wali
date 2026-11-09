# todo.md — Daftar Tugas

Rencana lengkap dengan langkah TDD per task: `docs/superpowers/plans/2026-10-26-guru-wali.md`.
File ini hanya ringkasan status. Centang saat task selesai dan test lulus.

## Fase 0 — Fondasi

- [x] Task 1: Scaffold repo (native), health check
- [x] Task 2: Model ORM dan migrasi awal
- [x] Task 3: Auth satu password
- [x] Task 4: Pengaturan sekolah, guru, periode aktif

## Fase 1 — Data Inti

- [x] Task 5: Siswa — CRUD, pencarian, filter kelas
- [x] Task 6: Bimbingan — CRUD dan filter
- [x] Task 7: Jurnal
- [x] Task 8: Bank catatan + seed 40 entri

## Fase 2 — Olah Data

- [x] Task 9: Dashboard agregat
- [x] Task 10: Import Excel
- [x] Task 11: Ekspor Excel
- [x] Task 12: Laporan PDF

## Fase 3 — Antarmuka

- [x] Task 13: Frontend scaffold — layout, sidebar, login, api client
- [x] Task 14: Halaman Siswa — daftar dan detail
- [x] Task 15: Halaman Bimbingan — form dan tabel
- [x] Task 16: Halaman Jurnal
- [x] Task 17: Halaman Bank Catatan
- [x] Task 18: Halaman Dashboard
- [x] Task 19: Halaman Laporan dan Pengaturan

## Fase 4 — Penutup

- [ ] Task 20: Smoke test end-to-end dan README

## Setelah v1.0

- [ ] Foto siswa (butuh kolom `foto_path` + upload)
- [ ] Riwayat kelas per tahun ajaran (tabel `siswa_kelas`)
- [ ] Cetak jurnal satu periode sekaligus
