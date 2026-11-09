export interface LaporanParams {
  scope: "siswa" | "kelas" | "jurnal";
  siswaId?: number;
  kelas?: string;
  tahun_ajaran?: string;
  semester?: string;
  dari?: string;
  sampai?: string;
}

export function laporanHref(params: LaporanParams): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  let path = "";

  if (params.scope === "siswa" && params.siswaId) {
    path = `/api/laporan/siswa/${params.siswaId}.pdf`;
  } else if (params.scope === "kelas" && params.kelas) {
    path = `/api/laporan/kelas/${encodeURIComponent(params.kelas)}.pdf`;
  } else if (params.scope === "jurnal") {
    path = `/api/laporan/jurnal.pdf`;
  } else {
    path = `/api/laporan.pdf`;
  }

  const url = new URL(path, baseUrl);
  if (params.tahun_ajaran) url.searchParams.set("tahun_ajaran", params.tahun_ajaran);
  if (params.semester) url.searchParams.set("semester", params.semester);
  if (params.dari) url.searchParams.set("dari", params.dari);
  if (params.sampai) url.searchParams.set("sampai", params.sampai);

  return url.toString();
}

