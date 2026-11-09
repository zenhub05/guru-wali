import { test } from "node:test";
import assert from "node:assert";
import { laporanHref } from "./laporan.ts";

test("builds siswa report href with period", () => {
  assert.equal(
    laporanHref({
      scope: "siswa",
      siswaId: 7,
      tahun_ajaran: "2026/2027",
      semester: "Ganjil",
    }),
    "http://localhost:8000/api/laporan/siswa/7.pdf?tahun_ajaran=2026%2F2027&semester=Ganjil"
  );
});

test("builds kelas report href with encoded class name", () => {
  assert.equal(
    laporanHref({
      scope: "kelas",
      kelas: "X RPL 1",
    }),
    "http://localhost:8000/api/laporan/kelas/X%20RPL%201.pdf"
  );
});

test("builds jurnal report href with date range", () => {
  assert.equal(
    laporanHref({
      scope: "jurnal",
      dari: "2026-07-01",
      sampai: "2026-12-31",
    }),
    "http://localhost:8000/api/laporan/jurnal.pdf?dari=2026-07-01&sampai=2026-12-31"
  );
});

