# AGENTS.md — Aturan Kerja di Repo Ini

Berlaku untuk semua agen dan kontributor. `CLAUDE.md` mengimpor file ini.

## Konteks Produk

Aplikasi lokal satu-pengguna untuk guru wali SMK Negeri 1 Jogonalan. Desktop-only, offline,
bahasa Indonesia. Baca `design.md` sebelum mengubah perilaku, `PRD.md` sebelum mengubah lingkup.

## Perintah

```bash
docker compose up -d --build          # jalankan seluruh stack
docker compose logs -f api            # log backend
cd api && pytest -v                   # seluruh test backend
cd api && pytest tests/test_siswa.py -v
cd api && alembic revision --autogenerate -m "pesan"
cd api && alembic upgrade head
cd web && node --test                 # test frontend
cd web && npm run dev                 # dev server (butuh api jalan)
```

## Konvensi Kode

- Python 3.12, async SQLAlchemy. Tipe lengkap di semua fungsi publik.
- TypeScript strict. Tidak ada `any` baru.
- Nama domain memakai istilah Indonesia yang sama dengan UI: `siswa`, `bimbingan`, `jurnal`,
  `tindak_lanjut`, `tahun_ajaran`, `semester`.
- Enum wajib disalin persis dari Excel. Jangan terjemahkan, jangan ubah kapitalisasi.

Nilai sah:
- `jenis`: Pendampingan Akademik, Pengembangan Kompetensi, Pengembangan Keterampilan, Pembentukan Karakter
- `status`: Baik, Perlu Perhatian, Butuh Bantuan
- `semester`: Ganjil, Genap
- `tahun_ajaran`: format `YYYY/YYYY`

## Aturan yang Tidak Boleh Dilanggar

1. Jangan menambah kolom atau tabel yang tidak ada di `design.md` tanpa memperbarui dokumen itu dulu.
2. Jangan membuat endpoint baru tanpa test yang gagal lebih dulu.
3. Jangan menyimpan nama siswa sebagai salinan teks di tabel lain — selalu lewat `siswa_id`.
4. Jangan menghapus data lama saat periode aktif diganti. Filter bersifat opsional.
5. Jangan memakai `|safe` di template laporan. Autoescape harus tetap aktif.
6. Jangan menambah dependency untuk hal yang bisa diselesaikan stdlib atau yang sudah terpasang.

## Alur Kerja

Setiap perubahan mengikuti siklus: test gagal, implementasi minimal, test lulus, commit.
Detail ada di `workflow.md`. Daftar tugas ada di `todo.md`.
