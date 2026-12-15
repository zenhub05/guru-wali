"use client";

import { useEffect, useState } from "react";
import { BookOpen, Check, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { localToday } from "@/lib/format";
import type { Jurnal, PeriodeAktif, JenisBimbingan, BankCatatan } from "@/lib/types";
import { SiswaCombobox } from "@/components/siswa-combobox";
import { BankCatatanPicker } from "@/components/bank-catatan-picker";
import { validateJurnal } from "./jurnal-form.ts";

interface JurnalFormProps {
  initialData?: Jurnal | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const FOKUS_OPTIONS: JenisBimbingan[] = [
  "Pendampingan Akademik",
  "Pengembangan Kompetensi",
  "Pengembangan Keterampilan",
  "Pembentukan Karakter",
];

export function JurnalForm({ initialData, onSuccess, onCancel }: JurnalFormProps) {
  const isEdit = Boolean(initialData?.id);
  const [mode, setMode] = useState<"siswa" | "kelompok">(initialData?.siswa_id ? "siswa" : "kelompok");
  const [siswaId, setSiswaId] = useState<number | null>(initialData?.siswa_id ?? null);
  const [kelompok, setKelompok] = useState(initialData?.kelompok || "");
  const [tanggal, setTanggal] = useState(initialData?.tanggal || localToday());
  const [waktu, setWaktu] = useState(initialData?.waktu ? initialData.waktu.slice(0, 5) : "08:00");
  const [durasiMenit, setDurasiMenit] = useState<number>(initialData?.durasi_menit ?? 45);
  const [tahunAjaran, setTahunAjaran] = useState(initialData?.tahun_ajaran || "");
  const [semester, setSemester] = useState<"Ganjil" | "Genap">(initialData?.semester || "Ganjil");
  const [fokus, setFokus] = useState<JenisBimbingan>(initialData?.fokus || "Pendampingan Akademik");
  const [topik, setTopik] = useState(initialData?.topik || "");
  const [tindakLanjut, setTindakLanjut] = useState(initialData?.tindak_lanjut || "");

  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (initialData) {
      setMode(initialData.siswa_id ? "siswa" : "kelompok");
      setSiswaId(initialData.siswa_id ?? null);
      setKelompok(initialData.kelompok || "");
      setTanggal(initialData.tanggal);
      setWaktu(initialData.waktu ? initialData.waktu.slice(0, 5) : "08:00");
      setDurasiMenit(initialData.durasi_menit);
      setTahunAjaran(initialData.tahun_ajaran);
      setSemester(initialData.semester);
      setFokus(initialData.fokus);
      setTopik(initialData.topik);
      setTindakLanjut(initialData.tindak_lanjut);
      setErrors([]);
      return;
    }
    setMode("kelompok");
    setSiswaId(null);
    setKelompok("");
    setTanggal(localToday());
    setWaktu("08:00");
    setDurasiMenit(45);
    setFokus("Pendampingan Akademik");
    setTopik("");
    setTindakLanjut("");
    setErrors([]);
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
  }, [initialData]);

  const handleBankSelect = (item: BankCatatan) => {
    if (FOKUS_OPTIONS.includes(item.kategori as JenisBimbingan)) {
      setFokus(item.kategori as JenisBimbingan);
    }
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
      const payload = {
        tanggal,
        waktu: waktu.length === 5 ? `${waktu}:00` : waktu,
        tahun_ajaran: tahunAjaran,
        semester,
        siswa_id: currentSiswaId,
        kelompok: currentKelompok ? currentKelompok.trim() : null,
        fokus,
        topik: topik.trim(),
        tindak_lanjut: tindakLanjut.trim(),
        durasi_menit: durasiMenit,
      };
      if (isEdit && initialData?.id) {
        await api.patch(`/api/jurnal/${initialData.id}`, payload);
      } else {
        await api.post("/api/jurnal", payload);
      }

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
    <div className="w-full max-w-2xl bg-white border border-slate-100 rounded-3xl p-8 shadow-xl">
      <div className="flex items-center justify-between pb-5 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-base font-black text-slate-900 tracking-tight">
            {isEdit ? "Edit Jurnal Guru Wali" : "Form Jurnal Guru Wali"}
          </h2>
          <p className="text-xs text-slate-400 font-medium">Catat kegiatan harian pendampingan kelompok atau siswa.</p>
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
        {/* Subjek Sasaran Mode */}
        <div>
          <label className="block font-bold text-slate-700 mb-2">
            Sasaran Kegiatan <span className="text-rose-500">*</span>
          </label>
          <div className="flex items-center gap-2 mb-3">
            <button
              type="button"
              onClick={() => setMode("kelompok")}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                mode === "kelompok"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              Kelas / Kelompok
            </button>
            <button
              type="button"
              onClick={() => setMode("siswa")}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                mode === "siswa"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              Individu Siswa
            </button>
          </div>

          {mode === "kelompok" ? (
            <input
              type="text"
              value={kelompok}
              onChange={(e) => setKelompok(e.target.value)}
              placeholder="Contoh: XI RPL 1 atau Kelompok Praktik A"
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all"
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
            <label className="block font-bold text-slate-700 mb-1.5">
              Tanggal <span className="text-rose-500">*</span>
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
              Waktu Mulai <span className="text-rose-500">*</span>
            </label>
            <input
              type="time"
              value={waktu}
              onChange={(e) => setWaktu(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Durasi (Menit) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              max={600}
              value={durasiMenit}
              onChange={(e) => setDurasiMenit(parseInt(e.target.value, 10) || 0)}
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 font-mono shadow-xs transition-all"
              required
            />
          </div>
        </div>

        {/* Fokus Pendampingan */}
        <div>
          <label className="block font-bold text-slate-700 mb-1.5">
            Fokus Kegiatan <span className="text-rose-500">*</span>
          </label>
          <select
            value={fokus}
            onChange={(e) => setFokus(e.target.value as JenisBimbingan)}
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all cursor-pointer font-medium"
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
          <label className="block font-bold text-slate-700 mb-1.5">
            Topik / Uraian Kegiatan <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={topik}
            onChange={(e) => setTopik(e.target.value)}
            rows={3}
            placeholder="Uraian kegiatan atau pengamatan guru wali..."
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all leading-relaxed"
            required
          />
        </div>

        {/* Tindak Lanjut */}
        <div>
          <label className="block font-bold text-slate-700 mb-1.5">
            Tindak Lanjut / Hasil Kegiatan <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={tindakLanjut}
            onChange={(e) => setTindakLanjut(e.target.value)}
            rows={2}
            placeholder="Tindak lanjut atau rekomendasi berikutnya..."
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all leading-relaxed"
            required
          />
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
            <span>{submitting ? "Menyimpan..." : isEdit ? "Perbarui Jurnal" : "Simpan Jurnal"}</span>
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
