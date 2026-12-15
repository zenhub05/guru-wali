"use client";

import { useEffect, useState } from "react";
import { Check, X, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { BankCatatan } from "@/lib/types";
import { KATEGORI_ORDER } from "./bank-form.ts";

interface BankFormModalProps {
  isOpen: boolean;
  initialData?: BankCatatan | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function BankFormModal({
  isOpen,
  initialData,
  onClose,
  onSuccess,
}: BankFormModalProps) {
  const isEdit = Boolean(initialData?.id);
  const [kategori, setKategori] = useState(initialData?.kategori || KATEGORI_ORDER[0]);
  const [topik, setTopik] = useState(initialData?.topik || "");
  const [tindakLanjut, setTindakLanjut] = useState(initialData?.tindak_lanjut || "");
  const [urutan, setUrutan] = useState(initialData?.urutan || 1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setKategori(initialData?.kategori || KATEGORI_ORDER[0]);
    setTopik(initialData?.topik || "");
    setTindakLanjut(initialData?.tindak_lanjut || "");
    setUrutan(initialData?.urutan || 1);
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topik.trim() || !tindakLanjut.trim()) {
      setError("Topik dan tindak lanjut wajib diisi.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      if (isEdit && initialData?.id) {
        await api.patch(`/api/bank-catatan/${initialData.id}`, {
          kategori,
          topik: topik.trim(),
          tindak_lanjut: tindakLanjut.trim(),
          urutan,
        });
      } else {
        await api.post("/api/bank-catatan", {
          kategori,
          topik: topik.trim(),
          tindak_lanjut: tindakLanjut.trim(),
        });
      }
      onSuccess();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail || "Gagal menyimpan entri bank catatan");
      } else {
        setError("Gagal menghubungi server");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">
            {isEdit ? "Edit Template Catatan" : "Tambah Template Catatan Baru"}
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
              Kategori Pendampingan <span className="text-rose-500">*</span>
            </label>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs cursor-pointer font-medium"
            >
              {KATEGORI_ORDER.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Topik / Permasalahan <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={topik}
              onChange={(e) => setTopik(e.target.value)}
              rows={3}
              placeholder="Contoh: Kesulitan memahami materi produktif..."
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs leading-relaxed"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Saran Tindak Lanjut <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={tindakLanjut}
              onChange={(e) => setTindakLanjut(e.target.value)}
              rows={3}
              placeholder="Contoh: Pendampingan tutor sebaya dan latihan mandiri..."
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-slate-900 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs leading-relaxed"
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
              <span>{submitting ? "Menyimpan..." : "Simpan Template"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
