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
      setMsg({ type: "success", text: "Data sekolah berhasil disimpan." });
    } catch (err: any) {
      setMsg({ type: "error", text: err.detail || "Gagal menyimpan data sekolah." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-xs text-slate-400">Memuat data sekolah...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {msg && (
        <div
          className={`p-3 rounded-md border text-xs flex items-center gap-2 ${
            msg.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          {msg.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div>
        <label className="block font-semibold text-slate-700 mb-1">Nama Sekolah</label>
        <input
          type="text"
          value={data.nama_sekolah}
          onChange={(e) => setData({ ...data, nama_sekolah: e.target.value })}
          required
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none"
        />
      </div>

      <div>
        <label className="block font-semibold text-slate-700 mb-1">Alamat Sekolah</label>
        <input
          type="text"
          value={data.alamat || ""}
          onChange={(e) => setData({ ...data, alamat: e.target.value })}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Kepala Sekolah</label>
          <input
            type="text"
            value={data.nama_kepala_sekolah || data.kepala_sekolah || ""}
            onChange={(e) =>
              setData({ ...data, nama_kepala_sekolah: e.target.value, kepala_sekolah: e.target.value })
            }
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">NIP Kepala Sekolah</label>
          <input
            type="text"
            value={data.nip_kepala_sekolah || ""}
            onChange={(e) => setData({ ...data, nip_kepala_sekolah: e.target.value })}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none font-mono"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-800 text-white rounded-md font-semibold hover:bg-blue-900 transition-colors disabled:opacity-50"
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
    } catch (err: any) {
      setMsg({ type: "error", text: err.detail || "Gagal menyimpan data guru." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-xs text-slate-400">Memuat data guru...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {msg && (
        <div
          className={`p-3 rounded-md border text-xs flex items-center gap-2 ${
            msg.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          {msg.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div>
        <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap & Gelar Guru Wali</label>
        <input
          type="text"
          value={data.nama || data.nama_guru || ""}
          onChange={(e) => setData({ ...data, nama: e.target.value, nama_guru: e.target.value })}
          required
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none"
        />
      </div>

      <div>
        <label className="block font-semibold text-slate-700 mb-1">NIP Guru</label>
        <input
          type="text"
          value={data.nip || data.nip_guru || ""}
          onChange={(e) => setData({ ...data, nip: e.target.value, nip_guru: e.target.value })}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none font-mono"
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-800 text-white rounded-md font-semibold hover:bg-blue-900 transition-colors disabled:opacity-50"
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
      setMsg({ type: "success", text: "Periode aktif berhasil diperbarui." });
    } catch (err: any) {
      setMsg({ type: "error", text: err.detail || "Gagal memperbarui periode." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-xs text-slate-400">Memuat periode...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {msg && (
        <div
          className={`p-3 rounded-md border text-xs flex items-center gap-2 ${
            msg.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          {msg.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Tahun Ajaran Aktif</label>
          <input
            type="text"
            value={tahunAjaran}
            onChange={(e) => setTahunAjaran(e.target.value)}
            placeholder="YYYY/YYYY"
            required
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none font-mono"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">Semester Aktif</label>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value as "Ganjil" | "Genap")}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none"
          >
            <option value="Ganjil">Semester Ganjil</option>
            <option value="Genap">Semester Genap</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-800 text-white rounded-md font-semibold hover:bg-blue-900 transition-colors disabled:opacity-50"
        >
          <Check className="w-4 h-4" />
          <span>{saving ? "Menyimpan..." : "Simpan Periode Aktif"}</span>
        </button>
      </div>
    </form>
  );
}

export function ImportExcelForm() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<any | null>(null);
  const [committing, setCommitting] = useState(false);
  const [commitResult, setCommitResult] = useState<any | null>(null);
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
      const data = await api.post<any>("/api/impor/preview", formData);
      setPreview(data);
    } catch (err: any) {
      setError(err.detail || "Gagal membaca berkas Excel.");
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
      const res = await api.post<any>("/api/impor/commit", formData);
      setCommitResult(res);
      setPreview(null);
    } catch (err: any) {
      setError(err.detail || "Gagal menerapkan impor.");
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <div>
        <label className="block font-semibold text-slate-700 mb-1">
          Unggah Berkas Template Excel (.xlsx)
        </label>
        <p className="text-slate-500 mb-3">
          Sistem akan membaca sheet DATA BASE untuk data profil sekolah, guru wali, dan daftar siswa.
        </p>

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg p-6 bg-slate-50 hover:bg-slate-100/60 cursor-pointer transition-colors">
          <Upload className="w-6 h-6 text-slate-400 mb-2" />
          <span className="font-semibold text-slate-700">
            {file ? file.name : "Klik untuk memilih berkas Excel"}
          </span>
          <span className="text-[11px] text-slate-400 mt-1">Mendukung format .xlsx resmi JOGSA</span>
          <input
            type="file"
            accept=".xlsx"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {loading && (
        <div className="py-4 text-center text-slate-500 font-medium flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-blue-800" />
          <span>Menganalisis isi berkas Excel...</span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Preview Section */}
      {preview && (
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-800">Pratinjau Hasil Pembacaan</h4>
            <span className="text-[11px] font-mono text-emerald-700 font-semibold bg-emerald-100 px-2.5 py-0.5 rounded-full">
              {preview.siswa_valid} Siswa Siap Diimpor
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-[11px] bg-white p-3 rounded border border-slate-200">
            <div>
              <span className="text-slate-400 block">Profil Sekolah:</span>
              <strong className="text-slate-800">
                {preview.sekolah?.nama_sekolah || "Tidak ada perubahan"}
              </strong>
            </div>
            <div>
              <span className="text-slate-400 block">Guru Wali:</span>
              <strong className="text-slate-800">
                {preview.guru?.nama_guru || "Tidak ada perubahan"}
              </strong>
            </div>
          </div>

          {preview.errors && preview.errors.length > 0 && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-800 text-[11px] space-y-1">
              <strong>Peringatan Baris Dilewati:</strong>
              {preview.errors.map((err: any, idx: number) => (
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
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-800 text-white rounded-md font-semibold hover:bg-blue-900 transition-colors disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{committing ? "Menyimpan ke database..." : "Terapkan Impor ke Database"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Commit Result Success */}
      {commitResult && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Check className="w-4 h-4" />
            <span>Impor Data Berhasil Diterapkan!</span>
          </div>
          <div className="text-[11px] text-emerald-700">
            Siswa ditambahkan: <strong>{commitResult.siswa_created}</strong> • Siswa diperbarui:{" "}
            <strong>{commitResult.siswa_updated}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

