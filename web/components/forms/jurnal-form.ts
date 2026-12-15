export interface JurnalInput {
  tanggal?: string | null;
  waktu?: string | null;
  kelas?: string | null;
  kelompok?: string | null;
  siswa_id?: number | null;
  fokus?: string | null;
  topik?: string | null;
  catatan?: string | null;
  tindak_lanjut?: string | null;
  durasi_menit?: number | null;
}

export function validateJurnal(input: JurnalInput): string[] {
  const errors: string[] = [];
  const hasTarget = Boolean(
    input.siswa_id ||
      (input.kelompok && input.kelompok.trim()) ||
      (input.kelas && input.kelas.trim())
  );
  if (!hasTarget) {
    errors.push("Pilih siswa atau isi kelompok");
  }
  if (
    input.durasi_menit !== undefined &&
    input.durasi_menit !== null &&
    input.durasi_menit < 1
  ) {
    errors.push("Durasi minimal 1 menit");
  }
  const topikText = (input.topik !== undefined ? input.topik : input.catatan) ?? "";
  if (!topikText.trim()) {
    errors.push("Topik kegiatan wajib diisi");
  }
  if (!input.tindak_lanjut || !input.tindak_lanjut.trim()) {
    errors.push("Tindak lanjut wajib diisi");
  }
  return errors;
}

