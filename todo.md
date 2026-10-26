# todo.md — Daftar Tugas

Rencana lengkap dengan langkah TDD per task: `docs/superpowers/plans/2026-10-26-guru-wali.md`.
File ini hanya ringkasan status. Centang saat task selesai dan test lulus.

## Fase 0 — Fondasi

- [x] Task 1: Scaffold repo, Docker Compose, health check
- [x] Task 2: Model ORM dan migrasi awal
- [x] Task 3: Auth satu password
- [x] Task 4: Pengaturan sekolah, guru, periode aktif

## Fase 1 — Data Inti

- [x] Task 5: Siswa — CRUD, pencarian, filter kelas
- [x] Task 6: Bimbingan — CRUD dan filter
- [x] Task 7: Jurnal
- [x] Task 8: Bank catatan + seed 40 entri

## Fase 2 — Olah Data

- [ ] Task 9: Dashboard agregat
- [ ] Task 10: Import Excel
- [ ] Task 11: Ekspor Excel
- [ ] Task 12: Laporan PDF

## Fase 3 — Antarmuka

- [ ] Task 13: Frontend scaffold — layout, sidebar, login, api client
- [ ] Task 14: Halaman Siswa — daftar dan detail
- [ ] Task 15: Halaman Bimbingan — form dan tabel
- [ ] Task 16: Halaman Jurnal
- [ ] Task 17: Halaman Bank Catatan
- [ ] Task 18: Halaman Dashboard
- [ ] Task 19: Halaman Laporan dan Pengaturan

## Fase 4 — Penutup

- [ ] Task 20: Smoke test end-to-end dan README

## Setelah v1.0

- [ ] Foto siswa (butuh kolom `foto_path` + upload)
- [ ] Riwayat kelas per tahun ajaran (tabel `siswa_kelas`)
- [ ] Cetak jurnal satu periode sekaligus
