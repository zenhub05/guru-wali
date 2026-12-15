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
    "http://localhost:8000/api/laporan/kelas.pdf?kelas=X+RPL+1"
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

test("returns empty string when required target missing", () => {
  assert.equal(laporanHref({ scope: "siswa" }), "");
  assert.equal(laporanHref({ scope: "kelas" }), "");
});

test("builds jurnal report href with bulan", () => {
  assert.equal(
    laporanHref({ scope: "jurnal", bulan: "2026-10" }),
    "http://localhost:8000/api/laporan/jurnal.pdf?bulan=2026-10"
  );
});

test("builds complete dokumen href for PDF and DOCX", () => {
  assert.equal(
    laporanHref({ scope: "dokumen", format: "pdf", tahun_ajaran: "2026/2027", subjudul: "Triwulan III" }),
    "http://localhost:8000/api/laporan/dokumen.pdf?tahun_ajaran=2026%2F2027&subjudul=Triwulan+III"
  );
  assert.equal(
    laporanHref({ scope: "dokumen", format: "docx", semester: "Ganjil" }),
    "http://localhost:8000/api/laporan/dokumen.docx?semester=Ganjil"
  );
});

