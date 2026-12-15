import { buildUrl } from "./api.ts";

export interface LaporanParams {
  scope: "siswa" | "kelas" | "jurnal" | "dokumen";
  format?: "pdf" | "docx";
  siswaId?: number;
  kelas?: string;
  tahun_ajaran?: string;
  semester?: string;
  bulan?: string;
  dari?: string;
  sampai?: string;
  subjudul?: string;
}

export function laporanHref(params: LaporanParams): string {
  let path = "";

  if (params.scope === "siswa") {
    if (!params.siswaId) return "";
    path = `/api/laporan/siswa/${params.siswaId}.pdf`;
  } else if (params.scope === "kelas") {
    if (!params.kelas) return "";
    path = "/api/laporan/kelas.pdf";
  } else if (params.scope === "dokumen") {
    path = params.format === "docx" ? "/api/laporan/dokumen.docx" : "/api/laporan/dokumen.pdf";
  } else {
    path = "/api/laporan/jurnal.pdf";
  }

  return buildUrl(path, {
    kelas: params.scope === "kelas" || params.scope === "dokumen" ? params.kelas : undefined,
    tahun_ajaran: params.tahun_ajaran,
    semester: params.semester,
    bulan: params.scope === "jurnal" ? params.bulan : undefined,
    subjudul: params.scope === "dokumen" ? params.subjudul : undefined,
    dari: params.dari,
    sampai: params.sampai,
  });
}

