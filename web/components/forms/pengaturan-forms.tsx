"use client";

import { useEffect, useState } from "react";
import { Check, Upload, AlertCircle, FileSpreadsheet, RefreshCw } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { Sekolah, Guru, PeriodeAktif } from "@/lib/types";

export function SekolahForm() {
  const [data, setData] = useState<Sekolah>({
    id: 1,
    nama_sekolah: "",
    alamat: "",
    kepala_sekolah: "",
    nip_kepala_sekolah: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    api
      .get<Sekolah>("/api/pengaturan/sekolah")
      .then((res) => setData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await api.put<Sekolah>("/api/pengaturan/sekolah", data);
      setData(res);
      setMsg({ type: "success", text: "Data profil sekolah berhasil disimpan." });
    } catch (err) {
      setMsg({
        type: "error",
        text: err instanceof ApiError ? err.detail : "Gagal menyimpan data sekolah.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-xs font-semibold text-slate-400 py-4">Memuat data sekolah...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {msg && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center gap-2.5 font-medium ${
            msg.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
              : "bg-rose-50 text-rose-700 border-rose-100"
          }`}
        >
          {msg.type === "success" ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div>
        <label className="block font-bold text-slate-700 mb-1.5">Nama Satuan Pendidikan</label>
        <input
          type="text"
          value={data.nama_sekolah}
          onChange={(e) => setData({ ...data, nama_sekolah: e.target.value })}
          required
          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all"
        />
      </div>

      <div>
        <label className="block font-bold text-slate-700 mb-1.5">Alamat Lengkap</label>
        <input
          type="text"
          value={data.alamat || ""}
          onChange={(e) => setData({ ...data, alamat: e.target.value })}
          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-bold text-slate-700 mb-1.5">Nama Kepala Sekolah</label>
          <input
            type="text"
            value={data.nama_kepala_sekolah || data.kepala_sekolah || ""}
            onChange={(e) =>
              setData({ ...data, nama_kepala_sekolah: e.target.value, kepala_sekolah: e.target.value })
            }
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all"
          />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1.5">NIP Kepala Sekolah</label>
          <input
            type="text"
            value={data.nip_kepala_sekolah || ""}
            onChange={(e) => setData({ ...data, nip_kepala_sekolah: e.target.value })}
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 font-mono shadow-xs transition-all"
          />
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-bold transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>{saving ? "Menyimpan..." : "Simpan Profil Sekolah"}</span>
        </button>
      </div>
    </form>
  );
}

export function GuruForm() {
  const [data, setData] = useState<Guru>({ nama: "", nip: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    api
      .get<Guru>("/api/pengaturan/guru")
      .then((res) => setData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await api.put<Guru>("/api/pengaturan/guru", data);
      setData(res);
      setMsg({ type: "success", text: "Data guru wali berhasil disimpan." });
    } catch (err) {
      setMsg({
        type: "error",
        text: err instanceof ApiError ? err.detail : "Gagal menyimpan data guru.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-xs font-semibold text-slate-400 py-4">Memuat data guru...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {msg && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center gap-2.5 font-medium ${
            msg.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
              : "bg-rose-50 text-rose-700 border-rose-100"
          }`}
        >
          {msg.type === "success" ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div>
        <label className="block font-bold text-slate-700 mb-1.5">Nama Lengkap & Gelar Guru Wali</label>
        <input
          type="text"
          value={data.nama || data.nama_guru || ""}
          onChange={(e) => setData({ ...data, nama: e.target.value, nama_guru: e.target.value })}
          required
          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all"
        />
      </div>

      <div>
        <label className="block font-bold text-slate-700 mb-1.5">NIP Guru Wali</label>
        <input
          type="text"
          value={data.nip || data.nip_guru || ""}
          onChange={(e) => setData({ ...data, nip: e.target.value, nip_guru: e.target.value })}
          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 font-mono shadow-xs transition-all"
        />
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-bold transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>{saving ? "Menyimpan..." : "Simpan Data Guru"}</span>
        </button>
      </div>
    </form>
  );
}

export function PeriodeAktifForm() {
  const [tahunAjaran, setTahunAjaran] = useState("");
  const [semester, setSemester] = useState<"Ganjil" | "Genap">("Ganjil");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    api
      .get<PeriodeAktif>("/api/pengaturan/periode")
      .then((res) => {
        setTahunAjaran(res.tahun_ajaran);
        setSemester(res.semester);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await api.put<PeriodeAktif>("/api/pengaturan/periode", {
        tahun_ajaran: tahunAjaran,
        semester,
      });
      setTahunAjaran(res.tahun_ajaran);
      setSemester(res.semester);
      setMsg({ type: "success", text: "Periode aktif berjalan berhasil diperbarui." });
    } catch (err) {
      setMsg({
        type: "error",
        text: err instanceof ApiError ? err.detail : "Gagal memperbarui periode.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-xs font-semibold text-slate-400 py-4">Memuat periode...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {msg && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center gap-2.5 font-medium ${
            msg.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
              : "bg-rose-50 text-rose-700 border-rose-100"
          }`}
        >
          {msg.type === "success" ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-bold text-slate-700 mb-1.5">Tahun Ajaran Berjalan</label>
          <input
            type="text"
            value={tahunAjaran}
            onChange={(e) => setTahunAjaran(e.target.value)}
            placeholder="YYYY/YYYY"
            required
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 font-mono shadow-xs transition-all"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1.5">Semester Berjalan</label>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value as "Ganjil" | "Genap")}
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all cursor-pointer font-medium"
          >
            <option value="Ganjil">Semester Ganjil</option>
            <option value="Genap">Semester Genap</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-bold transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>{saving ? "Menyimpan..." : "Simpan Periode Aktif"}</span>
        </button>
      </div>
    </form>
  );
}

interface ImportPreviewData {
  sekolah: Record<string, string> | null;
  guru: Record<string, string> | null;
  siswa_valid: number;
  siswa_skip: number;
  errors: { baris: number; pesan: string }[];
  sample: { nis: string; nama: string; kelas: string }[];
}

interface ImportCommitResult {
  sekolah_updated: boolean;
  guru_updated: boolean;
  siswa_created: number;
  siswa_updated: number;
}

export function ImportExcelForm() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<ImportPreviewData | null>(null);
  const [committing, setCommitting] = useState(false);
  const [commitResult, setCommitResult] = useState<ImportCommitResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(null);
    setCommitResult(null);
    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("file", selected);

    try {
      const data = await api.post<ImportPreviewData>("/api/impor/preview", formData);
      setPreview(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Gagal membaca berkas Excel.");
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    if (!file) return;
    setCommitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post<ImportCommitResult>("/api/impor/commit", formData);
      setCommitResult(res);
      setPreview(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Gagal menerapkan impor.");
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      <div>
        <label className="block font-bold text-slate-700 mb-1">
          Unggah Berkas Spreadsheet Template Excel (.xlsx)
        </label>
        <p className="text-slate-400 mb-3 font-medium">
          Sistem akan membaca sheet DATA BASE untuk data identitas sekolah, guru wali, dan daftar siswa binaan.
        </p>

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 hover:border-violet-400 rounded-3xl p-8 bg-slate-50/50 hover:bg-violet-50/20 cursor-pointer transition-all">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mb-3 shadow-xs">
            <Upload className="w-6 h-6" />
          </div>
          <span className="font-bold text-slate-800 text-sm">
            {file ? file.name : "Klik atau jatuhkan berkas Excel di sini"}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 font-medium">
            Mendukung format .xlsx resmi Salinan Apk GURU WALI JOGSA
          </span>
          <input
            type="file"
            accept=".xlsx"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {loading && (
        <div className="py-6 text-center text-slate-500 font-bold flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-violet-600" />
          <span>Menganalisis dan memvalidasi isi berkas Excel...</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-2.5 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Preview Section */}
      {preview && (
        <div className="p-5 bg-slate-50/60 border border-slate-100 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-sm">Pratinjau Hasil Pembacaan</h4>
            <span className="text-[11px] font-mono text-emerald-800 font-bold bg-emerald-100 px-3 py-1 rounded-full">
              {preview.siswa_valid} Siswa Siap Diimpor
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs">
            <div>
              <span className="text-slate-400 font-medium block">Profil Satuan Pendidikan:</span>
              <strong className="text-slate-900 font-bold">
                {preview.sekolah?.nama_sekolah || "Tidak ada perubahan"}
              </strong>
            </div>
            <div>
              <span className="text-slate-400 font-medium block">Guru Wali:</span>
              <strong className="text-slate-900 font-bold">
                {preview.guru?.nama || "Tidak ada perubahan"}
              </strong>
            </div>
          </div>

          {preview.errors && preview.errors.length > 0 && (
            <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl text-amber-800 text-[11px] space-y-1">
              <strong className="font-bold">Peringatan Baris Dilewati:</strong>
              {preview.errors.map((err, idx) => (
                <div key={idx}>
                  Baris {err.baris}: {err.pesan}
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleCommit}
              disabled={committing || preview.siswa_valid === 0}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-bold transition-colors disabled:opacity-50 shadow-xs cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{committing ? "Menyimpan ke database..." : "Terapkan Impor ke Database"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Commit Result Success */}
      {commitResult && (
        <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-3xl text-emerald-900 space-y-1.5 shadow-xs">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Impor Data Berhasil Diterapkan ke Database!</span>
          </div>
          <div className="text-xs text-emerald-700 font-medium">
            Siswa baru ditambahkan: <strong>{commitResult.siswa_created}</strong> • Siswa diperbarui:{" "}
            <strong>{commitResult.siswa_updated}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
