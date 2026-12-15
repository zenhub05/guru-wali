export type Semester = "Ganjil" | "Genap";

export type JenisBimbingan =
  | "Pendampingan Akademik"
  | "Pengembangan Kompetensi"
  | "Pengembangan Keterampilan"
  | "Pembentukan Karakter";

export type StatusBimbingan = "Baik" | "Perlu Perhatian" | "Butuh Bantuan";

export interface PaginatedList<T> {
  items: T[];
  total: number;
}

export interface PeriodeAktif {
  tahun_ajaran: string;
  semester: Semester;
}

export interface Sekolah {
  id?: number;
  nama_sekolah: string;
  npsn?: string;
  alamat?: string;
  kode_pos?: string;
  desa?: string;
  kecamatan?: string;
  kabupaten?: string;
  provinsi?: string;
  email?: string;
  nama_kepala_sekolah?: string;
  nip_kepala_sekolah?: string;
  kepala_sekolah?: string;
}

export interface Guru {
  id?: number;
  nama: string;
  nip?: string;
  email?: string;
  hp?: string;
  jabatan?: string;
  unit_kerja?: string;
  nama_guru?: string;
  nip_guru?: string;
}

export interface Siswa {
  id: number;
  nis: string;
  nama: string;
  kelas: string;
  aktif?: boolean;
  status_terakhir?: StatusBimbingan | null;
  tanggal_terakhir?: string | null;
  jumlah_bimbingan?: number;
  jenis_kelamin?: string | null;
}

export interface Bimbingan {
  id: number;
  siswa_id: number;
  nama_siswa?: string;
  kelas?: string;
  tanggal: string;
  tahun_ajaran: string;
  semester: Semester;
  jenis: JenisBimbingan;
  catatan: string;
  permasalahan?: string;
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

export interface TerakhirDibimbing {
  bimbingan_id: number;
  id: number;
  nama: string;
  kelas: string;
  tanggal: string;
  status: StatusBimbingan;
}

export interface PerluPerhatian {
  id: number;
  nama: string;
  kelas: string;
  status_terakhir: StatusBimbingan;
  tanggal_terakhir: string;
}

export interface TrenTitik {
  bulan: string;
  jumlah: number;
}

export interface DashboardStats {
  total_siswa: number;
  total_bimbingan: number;
  butuh_bantuan: number;
  belum_dibimbing: number;
  status_dist: Record<string, number>;
  siswa_status_dist: Record<string, number>;
  jenis_dist: Record<string, number>;
  tren_bulanan: TrenTitik[];
  terakhir_dibimbing: TerakhirDibimbing[];
  perlu_perhatian: PerluPerhatian[];
}

export interface AuthStatus {
  authenticated: boolean;
  protected: boolean;
}

export type KategoriFoto = "Kelompok" | "Individu";

export interface FotoBimbingan {
  id: number;
  kategori: KategoriFoto;
  siswa_id: number | null;
  nama_siswa: string | null;
  tahun_ajaran: string;
  semester: Semester;
  keterangan: string;
  url: string;
}

