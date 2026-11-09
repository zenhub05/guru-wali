"use client";

import { useState } from "react";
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
  if (!isOpen) return null;

  const isEdit = Boolean(initialData?.id);
  const [kategori, setKategori] = useState(initialData?.kategori || KATEGORI_ORDER[0]);
  const [topik, setTopik] = useState(initialData?.topik || "");
  const [tindakLanjut, setTindakLanjut] = useState(initialData?.tindak_lanjut || "");
  const [urutan, setUrutan] = useState(initialData?.urutan || 1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg bg-white rounded-lg border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">
            {isEdit ? "Edit Template Catatan" : "Tambah Template Catatan Baru"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="m-4 flex items-center gap-2 rounded-md bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Kategori Pendampingan <span className="text-rose-500">*</span>
            </label>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            >
              {KATEGORI_ORDER.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Topik / Permasalahan <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={topik}
              onChange={(e) => setTopik(e.target.value)}
              rows={3}
              placeholder="Contoh: Kesulitan memahami materi produktif..."
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Saran Tindak Lanjut <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={tindakLanjut}
              onChange={(e) => setTindakLanjut(e.target.value)}
              rows={3}
              placeholder="Contoh: Pendampingan tutor sebaya dan latihan mandiri..."
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-800 text-white rounded-md font-semibold hover:bg-blue-900 disabled:opacity-50 transition-colors"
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

