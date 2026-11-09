"use client";

import { useEffect, useState } from "react";
import { BookOpen, Check, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { PeriodeAktif, JenisBimbingan, StatusBimbingan, BankCatatan } from "@/lib/types";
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
      .get<PeriodeAktif>("/api/pengaturan/periode")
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
    setPermasalahan(item.topik);
    setTindakLanjut(item.tindak_lanjut);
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
        catatan: permasalahan.trim(),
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
    <div className="w-full max-w-2xl bg-white border border-slate-100 rounded-3xl p-8 shadow-xl">
      <div className="flex items-center justify-between pb-5 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-base font-black text-slate-900 tracking-tight">Form Layanan Bimbingan</h2>
          <p className="text-xs text-slate-400 font-medium">Catat sesi pendampingan siswa secara terstruktur.</p>
        </div>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-violet-50 text-violet-700 rounded-2xl text-xs font-bold hover:bg-violet-100 transition-colors shadow-xs cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Pilih dari Bank Catatan</span>
        </button>
      </div>

      {errors.length > 0 && (
        <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-100 p-4 text-xs text-rose-700 space-y-1">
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
          <label className="block font-bold text-slate-700 mb-1.5">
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
            <label className="block font-bold text-slate-700 mb-1.5">
              Tanggal Bimbingan <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Tahun Ajaran <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={tahunAjaran}
              onChange={(e) => setTahunAjaran(e.target.value)}
              placeholder="Contoh: 2025/2026"
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 font-mono shadow-xs transition-all"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Semester <span className="text-rose-500">*</span>
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value as "Ganjil" | "Genap")}
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all cursor-pointer"
            >
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>
        </div>

        {/* Jenis Bimbingan */}
        <div>
          <label className="block font-bold text-slate-700 mb-1.5">
            Jenis Pendampingan <span className="text-rose-500">*</span>
          </label>
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as JenisBimbingan)}
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all cursor-pointer font-medium"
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
          <label className="block font-bold text-slate-700 mb-1.5">
            Permasalahan / Catatan Perkembangan <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={permasalahan}
            onChange={(e) => setPermasalahan(e.target.value)}
            rows={3}
            placeholder="Tuliskan kendala atau hasil pengamatan perilaku/akademik siswa..."
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all leading-relaxed"
            required
          />
        </div>

        {/* Tindak Lanjut */}
        <div>
          <label className="block font-bold text-slate-700 mb-1.5">
            Tindak Lanjut / Arahan Guru Wali <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={tindakLanjut}
            onChange={(e) => setTindakLanjut(e.target.value)}
            rows={2}
            placeholder="Rencana tindak lanjut, kesepakatan target perubahan, atau arahan solusi..."
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all leading-relaxed"
            required
          />
        </div>

        {/* Status */}
        <div>
          <label className="block font-bold text-slate-700 mb-2">
            Status Perkembangan <span className="text-rose-500">*</span>
          </label>
          <div className="flex items-center gap-3 pt-0.5">
            {STATUS_OPTIONS.map((st) => (
              <label
                key={st}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl border cursor-pointer font-bold transition-all ${
                  status === st
                    ? "bg-violet-50 border-violet-300 text-violet-900 shadow-xs"
                    : "bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="status"
                  value={st}
                  checked={status === st}
                  onChange={() => setStatus(st)}
                  className="accent-violet-600"
                />
                <span>{st}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-100">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 font-bold transition-colors cursor-pointer"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-2xl font-bold disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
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
