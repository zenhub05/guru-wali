"use client";

import { useRef, useState } from "react";
import { Check, X, AlertCircle, FileSpreadsheet, Upload, Download } from "lucide-react";
import { api, ApiError } from "@/lib/api";

const MAX_FILE_BYTES = 5 * 1024 * 1024;

interface ImportPreview {
  siswa_valid: number;
  siswa_skip: number;
  errors: { baris: number; pesan: string }[];
  sample: { nis: string; nama: string; kelas: string }[];
  sekolah: Record<string, string> | null;
  guru: Record<string, string> | null;
}

interface ImportResult {
  sekolah_updated: boolean;
  guru_updated: boolean;
  siswa_created: number;
  siswa_updated: number;
}

interface SiswaImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: ImportResult) => void;
}

export function SiswaImportModal({ isOpen, onClose, onSuccess }: SiswaImportModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const reset = () => {
    setFile(null);
    setPreview(null);
    setLoading(false);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleDownloadTemplate = async () => {
    setDownloading(true);
    setError(null);
    try {
      const blob = await api.get<Blob>("/api/impor/template");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "template-impor-siswa.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Gagal mengunduh template Excel");
    } finally {
      setDownloading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setPreview(null);
    setError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (!selected.name.toLowerCase().endsWith(".xlsx")) {
      setFile(null);
      setError("Hanya file Excel (.xlsx) yang diterima.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (selected.size > MAX_FILE_BYTES) {
      setFile(null);
      setError("Ukuran file melebihi batas maksimal 5 MB.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setFile(selected);
  };

  const handlePreview = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const data = await api.post<ImportPreview>("/api/impor/preview", fd);
      setPreview(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Gagal membaca file");
      setPreview(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const result = await api.post<ImportResult>("/api/impor/commit", fd);
      reset();
      onSuccess(result);
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Gagal mengimpor data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-violet-600" />
            Import Data Siswa dari Excel
          </h3>
          <button
            type="button"
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 flex items-center gap-2 rounded-2xl bg-rose-50 border border-rose-100 p-3.5 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-6 space-y-4 text-xs">
          <p className="text-slate-500 leading-relaxed">
            Pilih file Excel (.xlsx) dengan sheet <span className="font-semibold text-slate-700">DATA BASE</span> berisi
            kolom <span className="font-semibold text-slate-700">NO</span>,{" "}
            <span className="font-semibold text-slate-700">NIS</span>,{" "}
            <span className="font-semibold text-slate-700">NAMA SISWA</span>, dan{" "}
            <span className="font-semibold text-slate-700">KELAS</span>. Siswa dengan NIS yang sudah ada akan diperbarui.
          </p>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 text-violet-600 hover:text-violet-800 font-bold text-xs disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="underline">
              {downloading ? "Mengunduh Template..." : "Unduh Template Excel (.xlsx)"}
            </span>
          </button>

          <input
            ref={inputRef}
            type="file"
            accept=".xlsx"
            onChange={handleFileChange}
            className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-slate-700 file:mr-3 file:rounded-xl file:border-0 file:bg-violet-50 file:px-3 file:py-1.5 file:text-violet-700 file:font-bold file:cursor-pointer shadow-xs"
          />

          {preview && (
            <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Check className="w-4 h-4 text-emerald-600" />
                {preview.siswa_valid} siswa siap diimpor
                {preview.siswa_skip > 0 && (
                  <span className="text-slate-400 font-medium">({preview.siswa_skip} baris kosong dilewati)</span>
                )}
              </div>
              {(preview.sekolah || preview.guru) && (
                <div className="text-[11px] text-slate-500">
                  Data tambahan terdeteksi:{" "}
                  {[preview.sekolah ? "Profil Sekolah" : null, preview.guru ? "Data Guru Wali" : null]
                    .filter(Boolean)
                    .join(" & ")}{" "}
                  (ikut diperbarui).
                </div>
              )}
              {preview.errors.length > 0 && (
                <div className="text-rose-600 space-y-0.5">
                  {preview.errors.slice(0, 5).map((e, i) => (
                    <div key={i}>
                      {e.baris > 0 ? `Baris ${e.baris}: ${e.pesan}` : e.pesan}
                    </div>
                  ))}
                  {preview.errors.length > 5 && (
                    <div className="text-slate-400">+{preview.errors.length - 5} error lainnya</div>
                  )}
                </div>
              )}
              {preview.sample.length > 0 && (
                <div className="rounded-xl border border-slate-100 bg-white overflow-hidden">
                  <div className="flex gap-3 px-3 py-1.5 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    <span className="w-24 shrink-0">NIS</span>
                    <span className="flex-1">Nama Siswa</span>
                    <span>Kelas</span>
                  </div>
                  <div className="max-h-36 overflow-y-auto divide-y divide-slate-100 px-3">
                    {preview.sample.map((s) => (
                      <div key={s.nis} className="flex gap-3 py-1.5 text-slate-600">
                        <span className="font-mono w-24 shrink-0">{s.nis}</span>
                        <span className="font-semibold truncate flex-1">{s.nama}</span>
                        <span className="text-slate-500 shrink-0">{s.kelas}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 font-bold transition-colors cursor-pointer"
          >
            Batal
          </button>
          {!preview ? (
            <button
              type="button"
              onClick={handlePreview}
              disabled={!file || loading}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-bold disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{loading ? "Memeriksa..." : "Periksa File"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCommit}
              disabled={loading || preview.siswa_valid === 0}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-bold disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{loading ? "Mengimpor..." : "Impor Sekarang"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
