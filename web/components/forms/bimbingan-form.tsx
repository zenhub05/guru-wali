"use client";

import { useEffect, useState } from "react";
import { BookOpen, Check, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { PeriodeAktif, JenisBimbingan, StatusBimbingan, BankCatatan, Siswa } from "@/lib/types";
import { SiswaCombobox } from "@/components/siswa-combobox";
import { BankCatatanPicker } from "@/components/bank-catatan-picker";
import { validateBimbingan } from "./bimbingan-form.ts";

interface BimbinganFormProps {
  initialSiswaId?: number;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const JENIS_OPTIONS: JenisBimbingan[] = [
  "Pendampingan Akademik",
  "Pengembangan Kompetensi",
  "Pengembangan Keterampilan",
  "Pembentukan Karakter",
];

const STATUS_OPTIONS: StatusBimbingan[] = ["Baik", "Perlu Perhatian", "Butuh Bantuan"];

export function BimbinganForm({ initialSiswaId, onSuccess, onCancel }: BimbinganFormProps) {
  const [siswaId, setSiswaId] = useState<number | null>(initialSiswaId || null);
  const [tanggal, setTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [tahunAjaran, setTahunAjaran] = useState("");
  const [semester, setSemester] = useState<"Ganjil" | "Genap">("Ganjil");
  const [jenis, setJenis] = useState<JenisBimbingan>("Pendampingan Akademik");
  const [permasalahan, setPermasalahan] = useState("");
  const [tindakLanjut, setTindakLanjut] = useState("");
  const [status, setStatus] = useState<StatusBimbingan>("Baik");

  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    api
      .get<PeriodeAktif>("/api/pengaturan/periode-aktif")
      .then((p) => {
        setTahunAjaran(p.tahun_ajaran);
        setSemester(p.semester);
      })
      .catch(() => {
        const year = new Date().getFullYear();
        setTahunAjaran(`${year}/${year + 1}`);
      });
  }, []);

  const handleBankSelect = (item: BankCatatan) => {
    setPermasalahan(item.permasalahan);
    setTindakLanjut(item.saran_tindak_lanjut);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateBimbingan({
      siswa_id: siswaId,
      tanggal,
      jenis,
      catatan: permasalahan,
      tindak_lanjut: tindakLanjut,
      status,
    });

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors([]);
    setSubmitting(true);

    try {
      await api.post("/api/bimbingan", {
        siswa_id: siswaId,
        tanggal,
        tahun_ajaran: tahunAjaran,
        semester,
        jenis,
        permasalahan: permasalahan.trim(),
        tindak_lanjut: tindakLanjut.trim(),
        status,
      });

      if (onSuccess) onSuccess();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors([err.detail || "Gagal menyimpan bimbingan"]);
      } else {
        setErrors(["Gagal menghubungi server"]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[720px] bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <h2 className="text-base font-bold text-slate-900">Form Bimbingan Siswa</h2>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-800 border border-blue-200 rounded text-xs font-semibold hover:bg-blue-100 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Ambil dari Bank Catatan</span>
        </button>
      </div>

      {errors.length > 0 && (
        <div className="mb-5 rounded-md bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 space-y-1">
          {errors.map((err, i) => (
            <div key={i} className="flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{err}</span>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* Siswa Selector */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Pilih Siswa <span className="text-rose-500">*</span>
          </label>
          <SiswaCombobox
            value={siswaId}
            onChange={(id) => setSiswaId(id)}
          />
        </div>

        {/* Tanggal & Periode */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Tanggal Bimbingan <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Tahun Ajaran <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={tahunAjaran}
              onChange={(e) => setTahunAjaran(e.target.value)}
              placeholder="Contoh: 2025/2026"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800 font-mono"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Semester <span className="text-rose-500">*</span>
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value as "Ganjil" | "Genap")}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            >
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>
        </div>

        {/* Jenis Bimbingan */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Jenis Pendampingan <span className="text-rose-500">*</span>
          </label>
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as JenisBimbingan)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
          >
            {JENIS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Permasalahan */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Permasalahan / Catatan Perkembangan <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={permasalahan}
            onChange={(e) => setPermasalahan(e.target.value)}
            rows={3}
            placeholder="Tuliskan kendala atau pengamatan terkait siswa..."
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            required
          />
        </div>

        {/* Tindak Lanjut */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Tindak Lanjut / Arahan Guru Wali <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={tindakLanjut}
            onChange={(e) => setTindakLanjut(e.target.value)}
            rows={2}
            placeholder="Rencana tindak lanjut, kesepakatan, atau solusi..."
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            required
          />
        </div>

        {/* Status */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Status Perkembangan <span className="text-rose-500">*</span>
          </label>
          <div className="flex items-center gap-4 pt-1">
            {STATUS_OPTIONS.map((st) => (
              <label key={st} className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                <input
                  type="radio"
                  name="status"
                  value={st}
                  checked={status === st}
                  onChange={() => setStatus(st)}
                  className="text-blue-800 focus:ring-blue-800"
                />
                <span>{st}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 font-semibold transition-colors"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-blue-800 text-white px-5 py-2 rounded-md font-semibold hover:bg-blue-900 disabled:opacity-50 transition-colors shadow-sm"
          >
            <Check className="w-4 h-4" />
            <span>{submitting ? "Menyimpan..." : "Simpan Bimbingan"}</span>
          </button>
        </div>
      </form>

      <BankCatatanPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handleBankSelect}
      />
    </div>
  );
}
