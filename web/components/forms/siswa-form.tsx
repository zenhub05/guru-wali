"use client";

import { useEffect, useState } from "react";
import { Check, X, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { Siswa } from "@/lib/types";

interface SiswaFormModalProps {
  isOpen: boolean;
  initialData?: Siswa | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function SiswaFormModal({ isOpen, initialData, onClose, onSuccess }: SiswaFormModalProps) {
  const [nis, setNis] = useState(initialData?.nis || "");
  const [nama, setNama] = useState(initialData?.nama || "");
  const [kelas, setKelas] = useState(initialData?.kelas || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNis(initialData?.nis || "");
    setNama(initialData?.nama || "");
    setKelas(initialData?.kelas || "");
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const isEdit = Boolean(initialData?.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nis.trim() || !nama.trim() || !kelas.trim()) {
      setError("NIS, nama, dan kelas wajib diisi.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const payload = { nis: nis.trim(), nama: nama.trim(), kelas: kelas.trim() };
      if (isEdit && initialData?.id) {
        await api.patch(`/api/siswa/${initialData.id}`, payload);
      } else {
        await api.post("/api/siswa", payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail || "Gagal menyimpan data siswa");
      } else {
        setError("Gagal menghubungi server");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">
            {isEdit ? "Edit Data Siswa" : "Tambah Siswa Baru"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-full hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="m-5 flex items-center gap-2 rounded-2xl bg-rose-50 border border-rose-100 p-3.5 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              NIS <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="Contoh: 202401001"
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs font-mono"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Nama Siswa <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama lengkap siswa"
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Kelas <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              placeholder="Contoh: XI RPL 1"
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 font-bold transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-bold disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{submitting ? "Menyimpan..." : "Simpan"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
