import { test } from "node:test";
import assert from "node:assert";
import { validateJurnal } from "./jurnal-form.ts";

test("requires either siswa or kelompok", () => {
  const errs = validateJurnal({
    tanggal: "2026-10-21",
    waktu: "09:30",
    fokus: "Pengembangan Keterampilan",
    topik: "t",
    tindak_lanjut: "x",
    durasi_menit: 30,
  });
  assert.ok(errs.includes("Pilih siswa atau isi kelompok"));
});

test("rejects zero duration", () => {
  const errs = validateJurnal({
    tanggal: "2026-10-21",
    waktu: "09:30",
    kelompok: "XI RPL 1",
    fokus: "Pembentukan Karakter",
    topik: "t",
    tindak_lanjut: "x",
    durasi_menit: 0,
  });
  assert.ok(errs.includes("Durasi minimal 1 menit"));
});

test("rejects blank topik and tindak_lanjut", () => {
  const errs = validateJurnal({
    tanggal: "2026-10-21",
    waktu: "09:30",
    kelompok: "XI RPL 1",
    fokus: "Pembentukan Karakter",
    topik: "  ",
    tindak_lanjut: "",
    durasi_menit: 30,
  });
  assert.ok(errs.includes("Topik kegiatan wajib diisi"));
  assert.ok(errs.includes("Tindak lanjut wajib diisi"));
});

