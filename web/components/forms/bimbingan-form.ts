export interface BimbinganInput {
  siswa_id?: number | null;
  tanggal?: string | null;
  jenis?: string | null;
  catatan?: string | null;
  permasalahan?: string | null;
  tindak_lanjut?: string | null;
  status?: string | null;
}

export function validateBimbingan(input: BimbinganInput): string[] {
  const errors: string[] = [];
  if (!input.siswa_id) {
    errors.push("Siswa wajib dipilih");
  }
  if (!input.tanggal || !input.tanggal.trim()) {
    errors.push("Tanggal bimbingan wajib diisi");
  }
  if (!input.jenis || !input.jenis.trim()) {
    errors.push("Jenis bimbingan wajib dipilih");
  }
  const text = (input.catatan !== undefined ? input.catatan : input.permasalahan) ?? "";
  if (!text.trim()) {
    errors.push("Catatan bimbingan wajib diisi");
  }
  if (!input.tindak_lanjut || !input.tindak_lanjut.trim()) {
    errors.push("Tindak lanjut wajib diisi");
  }
  if (!input.status || !input.status.trim()) {
    errors.push("Status bimbingan wajib dipilih");
  }
  return errors;
}

