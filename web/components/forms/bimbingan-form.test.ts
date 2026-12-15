import { test } from "node:test";
import assert from "node:assert";
import { validateBimbingan } from "./bimbingan-form.ts";

test("rejects blank catatan", () => {
  const errs = validateBimbingan({
    siswa_id: 1,
    tanggal: "2026-10-20",
    jenis: "Pendampingan Akademik",
    catatan: "   ",
    tindak_lanjut: "x",
    status: "Baik",
  });
  assert.ok(errs.includes("Catatan bimbingan wajib diisi"));
});

test("accepts complete input", () => {
  assert.deepEqual(
    validateBimbingan({
      siswa_id: 1,
      tanggal: "2026-10-20",
      jenis: "Pendampingan Akademik",
      catatan: "x",
      tindak_lanjut: "y",
      status: "Baik",
    }),
    []
  );
});

test("rejects blank tindak_lanjut", () => {
  const errs = validateBimbingan({
    siswa_id: 1,
    tanggal: "2026-10-20",
    jenis: "Pendampingan Akademik",
    catatan: "x",
    tindak_lanjut: "   ",
    status: "Baik",
  });
  assert.ok(errs.includes("Tindak lanjut wajib diisi"));
});

