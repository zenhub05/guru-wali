export type Semester = "Ganjil" | "Genap";

export type JenisBimbingan =
  | "Pendampingan Akademik"
  | "Pengembangan Kompetensi"
  | "Pengembangan Keterampilan"
  | "Pembentukan Karakter";

export type StatusBimbingan = "Baik" | "Perlu Perhatian" | "Butuh Bantuan";

export interface PeriodeAktif {
  tahun_ajaran: string;
  semester: Semester;
}

export interface Sekolah {
  id: number;
  nama_sekolah: string;
  alamat?: string | null;
  kepala_sekolah?: string | null;
  nip_kepala_sekolah?: string | null;
}

export interface Guru {
  id: number;
  nama_guru: string;
  nip_guru?: string | null;
}

export interface Siswa {
  id: number;
  nis: string;
  nama: string;
  kelas: string;
  jenis_kelamin?: string | null;
  status_terakhir?: StatusBimbingan | null;
  tanggal_terakhir?: string | null;
  jumlah_bimbingan?: number;
}

export interface Bimbingan {
  id: number;
  siswa_id: number;
  tanggal: string;
  tahun_ajaran: string;
  semester: Semester;
  jenis: JenisBimbingan;
  permasalahan: string;
  tindak_lanjut: string;
  status: StatusBimbingan;
  siswa?: Siswa;
}

export interface Jurnal {
  id: number;
  tanggal: string;
  waktu: string;
  tahun_ajaran: string;
  semester: Semester;
  siswa_id?: number | null;
  nama_siswa?: string | null;
  kelompok?: string | null;
  fokus: JenisBimbingan;
  topik: string;
  tindak_lanjut: string;
  durasi_menit: number;
}

export interface JurnalListResponse {
  items: Jurnal[];
  total: number;
}

export interface BankCatatan {
  id: number;
  kategori: string;
  topik: string;
  tindak_lanjut: string;
  urutan?: number;
}

export interface DashboardStats {
  total_siswa: number;
  total_bimbingan: number;
  total_jurnal: number;
  status_counts: Record<StatusBimbingan, number>;
  jenis_counts: Record<JenisBimbingan, number>;
  paling_butuh_perhatian: Siswa[];
}

export interface AuthStatus {
  authenticated: boolean;
  protected: boolean;
}

