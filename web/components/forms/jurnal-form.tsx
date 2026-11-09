"use client";

import { useEffect, useState } from "react";
import { BookOpen, Check, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { PeriodeAktif, JenisBimbingan, BankCatatan } from "@/lib/types";
import { SiswaCombobox } from "@/components/siswa-combobox";
import { BankCatatanPicker } from "@/components/bank-catatan-picker";
import { validateJurnal } from "./jurnal-form.ts";

interface JurnalFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

const FOKUS_OPTIONS: JenisBimbingan[] = [
  "Pendampingan Akademik",
  "Pengembangan Kompetensi",
  "Pengembangan Keterampilan",
  "Pembentukan Karakter",
];

export function JurnalForm({ onSuccess, onCancel }: JurnalFormProps) {
  const [mode, setMode] = useState<"siswa" | "kelompok">("kelompok");
  const [siswaId, setSiswaId] = useState<number | null>(null);
  const [kelompok, setKelompok] = useState("");
  const [tanggal, setTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [waktu, setWaktu] = useState("08:00");
  const [durasiMenit, setDurasiMenit] = useState<number>(45);
  const [tahunAjaran, setTahunAjaran] = useState("");
  const [semester, setSemester] = useState<"Ganjil" | "Genap">("Ganjil");
  const [fokus, setFokus] = useState<JenisBimbingan>("Pendampingan Akademik");
  const [topik, setTopik] = useState("");
  const [tindakLanjut, setTindakLanjut] = useState("");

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
    setTopik(item.topik);
    setTindakLanjut(item.tindak_lanjut);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const currentSiswaId = mode === "siswa" ? siswaId : null;
    const currentKelompok = mode === "kelompok" ? kelompok : null;

    const validationErrors = validateJurnal({
      tanggal,
      waktu,
      siswa_id: currentSiswaId,
      kelompok: currentKelompok,
      fokus,
      topik,
      tindak_lanjut: tindakLanjut,
      durasi_menit: durasiMenit,
    });

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors([]);
    setSubmitting(true);

    try {
      await api.post("/api/jurnal", {
        tanggal,
        waktu: waktu.length === 5 ? `${waktu}:00` : waktu,
        tahun_ajaran: tahunAjaran,
        semester,
        siswa_id: currentSiswaId,
        kelompok: currentKelompok,
        fokus,
        topik: topik.trim(),
        tindak_lanjut: tindakLanjut.trim(),
        durasi_menit: durasiMenit,
      });

      if (onSuccess) onSuccess();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors([err.detail || "Gagal menyimpan jurnal"]);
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
        <h2 className="text-base font-bold text-slate-900">Form Jurnal Kegiatan Guru Wali</h2>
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
        {/* Subjek Sasaran Toggle */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1.5">
            Sasaran Kegiatan <span className="text-rose-500">*</span>
          </label>
          <div className="flex items-center gap-4 mb-2">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
              <input
                type="radio"
                name="mode"
                checked={mode === "kelompok"}
                onChange={() => setMode("kelompok")}
                className="text-blue-800 focus:ring-blue-800"
              />
              <span>Kelas / Kelompok</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
              <input
                type="radio"
                name="mode"
                checked={mode === "siswa"}
                onChange={() => setMode("siswa")}
                className="text-blue-800 focus:ring-blue-800"
              />
              <span>Individu Siswa</span>
            </label>
          </div>

          {mode === "kelompok" ? (
            <input
              type="text"
              value={kelompok}
              onChange={(e) => setKelompok(e.target.value)}
              placeholder="Contoh: XI RPL 1 atau Kelompok Praktik A"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              required
            />
          ) : (
            <SiswaCombobox
              value={siswaId}
              onChange={(id) => setSiswaId(id)}
            />
          )}
        </div>

        {/* Tanggal, Waktu, Durasi */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Tanggal <span className="text-rose-500">*</span>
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
              Waktu Mulai <span className="text-rose-500">*</span>
            </label>
            <input
              type="time"
              value={waktu}
              onChange={(e) => setWaktu(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Durasi (Menit) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              max={600}
              value={durasiMenit}
              onChange={(e) => setDurasiMenit(parseInt(e.target.value, 10) || 0)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800 font-mono"
              required
            />
          </div>
        </div>

        {/* Fokus Pendampingan */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Fokus Kegiatan <span className="text-rose-500">*</span>
          </label>
          <select
            value={fokus}
            onChange={(e) => setFokus(e.target.value as JenisBimbingan)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
          >
            {FOKUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Topik / Kegiatan */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Topik / Uraian Kegiatan <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={topik}
            onChange={(e) => setTopik(e.target.value)}
            rows={3}
            placeholder="Uraian kegiatan atau pengamatan guru wali..."
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            required
          />
        </div>

        {/* Tindak Lanjut */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Tindak Lanjut / Hasil Kegiatan <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={tindakLanjut}
            onChange={(e) => setTindakLanjut(e.target.value)}
            rows={2}
            placeholder="Tindak lanjut atau rekomendasi berikutnya..."
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            required
          />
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
            <span>{submitting ? "Menyimpan..." : "Simpan Jurnal"}</span>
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

