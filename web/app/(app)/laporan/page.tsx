"use client";

import { useEffect, useState, useRef } from "react";
import {
  FileText,
  Eye,
  FileSpreadsheet,
  Printer,
  X,
  Camera,
  Upload,
  Trash2,
  AlertCircle,
  Download,
} from "lucide-react";
import { api, ApiError, buildUrl } from "@/lib/api";
import type { Siswa, PaginatedList, FotoBimbingan, KategoriFoto } from "@/lib/types";
import { PeriodeFilter } from "@/components/periode-filter";
import { SiswaCombobox } from "@/components/siswa-combobox";
import { laporanHref } from "@/lib/laporan.ts";
import { AppHeader } from "@/components/app-header";
import { gsap, useGSAP } from "@/lib/gsap";

export default function LaporanPage() {
  const [activeTab, setActiveTab] = useState<"cetak" | "foto">("cetak");
  const [scope, setScope] = useState<"dokumen" | "siswa" | "kelas" | "jurnal">("dokumen");
  const [siswaId, setSiswaId] = useState<number | null>(null);
  const [kelas, setKelas] = useState("");
  const [dokumenKelas, setDokumenKelas] = useState("");
  const [subjudul, setSubjudul] = useState("");
  const [kelasList, setKelasList] = useState<string[]>([]);
  const [tahunAjaran, setTahunAjaran] = useState<string | undefined>(undefined);
  const [semester, setSemester] = useState<string | undefined>(undefined);
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Tab Dokumentasi Foto state
  const [fotoList, setFotoList] = useState<FotoBimbingan[]>([]);
  const [loadingFoto, setLoadingFoto] = useState(false);
  const [fotoKategori, setFotoKategori] = useState<KategoriFoto>("Kelompok");
  const [fotoSiswaId, setFotoSiswaId] = useState<number | null>(null);
  const [fotoKeterangan, setFotoKeterangan] = useState("");
  const [fotoFiles, setFotoFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [fotoError, setFotoError] = useState<string | null>(null);
  const fotoInputRef = useRef<HTMLInputElement>(null);

  const laporanRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!laporanRef.current) return;
      gsap.fromTo(
        ".laporan-scope-card",
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.045,
          duration: 0.36,
          ease: "expo.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { dependencies: [activeTab], scope: laporanRef }
  );

  useEffect(() => {
    api
      .get<PaginatedList<Siswa>>("/api/siswa", { page_size: 500 })
      .then((res) => {
        const set = new Set<string>();
        (res.items || []).forEach((s) => {
          if (s.kelas) set.add(s.kelas);
        });
        const classes = Array.from(set).sort();
        setKelasList(classes);
        if (classes.length > 0 && !kelas) setKelas(classes[0]);
      })
      .catch(() => {});
  }, []);

  const fetchFoto = () => {
    setLoadingFoto(true);
    api
      .get<FotoBimbingan[]>("/api/foto", {
        tahun_ajaran: tahunAjaran,
        semester,
      })
      .then((rows) => setFotoList(rows || []))
      .catch(() => {})
      .finally(() => setLoadingFoto(false));
  };

  useEffect(() => {
    fetchFoto();
  }, [tahunAjaran, semester]);

  const currentHref = laporanHref({
    scope,
    format: "pdf",
    siswaId: siswaId || undefined,
    kelas: scope === "kelas" ? kelas || undefined : scope === "dokumen" ? dokumenKelas || undefined : undefined,
    tahun_ajaran: tahunAjaran,
    semester,
    dari: dari || undefined,
    sampai: sampai || undefined,
    subjudul: scope === "dokumen" ? subjudul.trim() || undefined : undefined,
  });

  const dokumenDocxHref = laporanHref({
    scope: "dokumen",
    format: "docx",
    kelas: dokumenKelas || undefined,
    tahun_ajaran: tahunAjaran,
    semester,
    dari: dari || undefined,
    sampai: sampai || undefined,
    subjudul: subjudul.trim() || undefined,
  });

  const handlePreview = () => {
    if (scope === "siswa" && !siswaId) {
      alert("Pilih siswa terlebih dahulu.");
      return;
    }
    if (scope === "kelas" && !kelas) {
      alert("Pilih kelas terlebih dahulu.");
      return;
    }
    setPreviewUrl(currentHref);
  };

  const handleDownloadExcel = () => {
    const url = buildUrl("/api/laporan/export.xlsx", {
      tahun_ajaran: tahunAjaran,
      semester,
      kelas: scope === "kelas" ? kelas : undefined,
      dari,
      sampai,
    });
    window.open(url, "_blank");
  };

  const handleUploadFoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fotoFiles.length === 0) {
      setFotoError("Pilih minimal satu file foto terlebih dahulu.");
      return;
    }

    setUploading(true);
    setFotoError(null);
    try {
      for (const file of fotoFiles) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("kategori", fotoKategori);
        if (fotoKategori === "Individu" && fotoSiswaId) {
          fd.append("siswa_id", String(fotoSiswaId));
        }
        if (tahunAjaran) fd.append("tahun_ajaran", tahunAjaran);
        if (semester) fd.append("semester", semester);
        fd.append("keterangan", fotoKeterangan.trim());
        await api.post<FotoBimbingan>("/api/foto", fd);
      }
      setFotoFiles([]);
      setFotoKeterangan("");
      setFotoSiswaId(null);
      if (fotoInputRef.current) fotoInputRef.current.value = "";
      fetchFoto();
    } catch (err) {
      setFotoError(err instanceof ApiError ? err.detail : "Gagal mengunggah foto.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFoto = async (id: number) => {
    if (!confirm("Hapus foto dokumentasi ini?")) return;
    try {
      await api.del(`/api/foto/${id}`);
      fetchFoto();
    } catch (err) {
      setFotoError(err instanceof ApiError ? err.detail : "Gagal menghapus foto.");
    }
  };

  const fotoKelompok = fotoList.filter((f) => f.kategori === "Kelompok");
  const fotoIndividu = fotoList.filter((f) => f.kategori === "Individu");

  return (
    <div ref={laporanRef} className="space-y-6 max-w-7xl mx-auto">
      <AppHeader breadcrumb="Cetak Laporan" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">
            Cetak Laporan & Dokumentasi Foto
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Cetak dokumen lengkap (Cover, Lampiran Bimbingan, Foto) ke PDF/Word serta ekspor Excel.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadExcel}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Ekspor Excel (.xlsx)</span>
        </button>
      </div>

      {/* Mode Tabs + Global Period Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("cetak")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "cetak"
                ? "dash-mint-active"
                : "text-cyan-100/80 hover:bg-cyan-300/10"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Cetak Laporan</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("foto")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "foto"
                ? "dash-mint-active"
                : "text-cyan-100/80 hover:bg-cyan-300/10"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Dokumentasi Foto ({fotoList.length})</span>
          </button>
        </div>

        <PeriodeFilter
          onChange={({ tahun_ajaran, semester }) => {
            setTahunAjaran(tahun_ajaran);
            setSemester(semester);
            setPreviewUrl(null);
          }}
        />
      </div>

      {activeTab === "cetak" ? (
        <>
          <div className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-8 shadow-xs space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-100">
              Pilih Format Dokumen Laporan
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  id: "dokumen",
                  label: "Dokumen Lengkap (Jurnal)",
                  desc: "Cover + Lampiran A & B Bimbingan + Dokumentasi Foto (PDF & Word)",
                },
                {
                  id: "siswa",
                  label: "Laporan Individu Siswa",
                  desc: "Rekap riwayat bimbingan per siswa (PDF)",
                },
                {
                  id: "kelas",
                  label: "Rekapitulasi Kelas",
                  desc: "Laporan seluruh siswa dalam satu kelas (PDF)",
                },
                {
                  id: "jurnal",
                  label: "Jurnal Kegiatan Guru Wali",
                  desc: "Buku harian log operasional pendampingan (PDF)",
                },
              ].map((item) => (
                <label
                  key={item.id}
                  onClick={() => {
                    setScope(item.id as "dokumen" | "siswa" | "kelas" | "jurnal");
                    setPreviewUrl(null);
                  }}
                  className={`laporan-scope-card cursor-pointer rounded-2xl p-4 flex flex-col justify-between transition-all border ${
                    scope === item.id
                      ? "border-[#67f3d5] bg-cyan-400/15 shadow-xs"
                      : "border-slate-100 hover:border-cyan-300/40 bg-slate-50/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-slate-900">{item.label}</span>
                    <input
                      type="radio"
                      name="scope"
                      checked={scope === item.id}
                      onChange={() => {}}
                      className="accent-[#67f3d5]"
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium leading-relaxed">
                    {item.desc}
                  </span>
                </label>
              ))}
            </div>

            {/* Dynamic Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
              {scope === "dokumen" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Subjudul Cover (Opsional)
                    </label>
                    <input
                      type="text"
                      value={subjudul}
                      onChange={(e) => {
                        setSubjudul(e.target.value);
                        setPreviewUrl(null);
                      }}
                      placeholder="Contoh: Triwulan III Semester Gasal"
                      className="w-full rounded-2xl border border-slate-200/80 px-3.5 py-2.5 text-xs shadow-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Cakupan Kelas (Opsional)
                    </label>
                    <select
                      value={dokumenKelas}
                      onChange={(e) => {
                        setDokumenKelas(e.target.value);
                        setPreviewUrl(null);
                      }}
                      className="w-full rounded-2xl border border-slate-200/80 px-3.5 py-2.5 text-xs font-semibold shadow-xs cursor-pointer"
                    >
                      <option value="">Semua Kelas</option>
                      {kelasList.map((k) => (
                        <option key={k} value={k}>
                          Kelas {k}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {scope === "siswa" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Pilih Siswa <span className="text-rose-500">*</span>
                  </label>
                  <SiswaCombobox
                    value={siswaId}
                    onChange={(id) => {
                      setSiswaId(id);
                      setPreviewUrl(null);
                    }}
                  />
                </div>
              )}

              {scope === "kelas" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Pilih Kelas <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={kelas}
                    onChange={(e) => {
                      setKelas(e.target.value);
                      setPreviewUrl(null);
                    }}
                    className="w-full rounded-2xl border border-slate-200/80 px-3.5 py-2.5 text-xs font-semibold shadow-xs cursor-pointer"
                  >
                    {kelasList.map((k) => (
                      <option key={k} value={k}>
                        Kelas {k}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Rentang Tanggal (Opsional)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={dari}
                    onChange={(e) => {
                      setDari(e.target.value);
                      setPreviewUrl(null);
                    }}
                    className="w-full rounded-2xl border border-slate-200/80 px-3 py-2 text-xs shadow-xs"
                  />
                  <span className="text-xs text-slate-400 font-medium">s/d</span>
                  <input
                    type="date"
                    value={sampai}
                    onChange={(e) => {
                      setSampai(e.target.value);
                      setPreviewUrl(null);
                    }}
                    className="w-full rounded-2xl border border-slate-200/80 px-3 py-2 text-xs shadow-xs"
                  />
                </div>
              </div>
            </div>

            {scope === "dokumen" && (
              <div className="rounded-2xl border border-cyan-200/20 bg-cyan-400/10 px-4 py-3 text-xs text-cyan-100 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Foto terlampir pada periode ini: <strong>{fotoKelompok.length} Kelompok</strong> •{" "}
                  <strong>{fotoIndividu.length} Individu</strong>.
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("foto")}
                  className="text-[#67f3d5] font-bold underline cursor-pointer"
                >
                  Kelola Foto Dokumentasi
                </button>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-5 border-t border-slate-100">
              <button
                type="button"
                onClick={handlePreview}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Pratinjau PDF</span>
              </button>

              {scope === "dokumen" && (
                <a
                  href={dokumenDocxHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-motion="btn"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-slate-950 rounded-2xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Word (.docx)</span>
                </a>
              )}

              <a
                href={currentHref || "#"}
                target={currentHref ? "_blank" : undefined}
                rel={currentHref ? "noopener noreferrer" : undefined}
                data-motion="btn"
                onClick={(e) => {
                  if (!currentHref) {
                    e.preventDefault();
                    handlePreview();
                  }
                }}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Buka / Cetak PDF</span>
              </a>
            </div>
          </div>

          {previewUrl && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800">Pratinjau Dokumen PDF Resmi</span>
                <button
                  type="button"
                  onClick={() => setPreviewUrl(null)}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 px-2 py-1 rounded-lg cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Tutup Pratinjau</span>
                </button>
              </div>
              <iframe
                src={previewUrl}
                className="w-full h-[680px] border border-slate-100 rounded-2xl bg-slate-50"
                title="Pratinjau Laporan"
              />
            </div>
          )}
        </>
      ) : (
        <div className="space-y-6">
          {/* Upload Form Card */}
          <form
            onSubmit={handleUploadFoto}
            className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-7 shadow-xs space-y-4 text-xs"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="font-bold text-slate-900 text-sm">Unggah Foto Dokumentasi Bimbingan</h2>
              <span className="text-[11px] text-slate-400">JPG / PNG / WEBP • Unlimited (bisa pilih banyak foto)</span>
            </div>

            {fotoError && (
              <div className="flex items-center gap-2 rounded-2xl bg-rose-500/20 border border-rose-400/35 p-3 text-rose-100">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{fotoError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Kategori Foto</label>
                <div className="flex gap-2">
                  {(["Kelompok", "Individu"] as const).map((kat) => (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setFotoKategori(kat)}
                      className={`flex-1 py-2.5 rounded-xl font-bold border transition-colors cursor-pointer ${
                        fotoKategori === kat
                          ? "dash-mint-active border-transparent"
                          : "border-cyan-200/20 text-cyan-100 hover:bg-cyan-300/10"
                      }`}
                    >
                      {kat}
                    </button>
                  ))}
                </div>
              </div>

              {fotoKategori === "Individu" ? (
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    Tautkan ke Siswa (Opsional)
                  </label>
                  <SiswaCombobox value={fotoSiswaId} onChange={(id) => setFotoSiswaId(id)} />
                </div>
              ) : (
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    Keterangan / Judul Foto
                  </label>
                  <input
                    type="text"
                    value={fotoKeterangan}
                    onChange={(e) => setFotoKeterangan(e.target.value)}
                    placeholder="Contoh: Bimbingan Kelompok X TJKT 1"
                    className="w-full rounded-2xl border border-slate-200/80 px-3.5 py-2.5 text-xs"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Pilih File Foto</label>
                <input
                  ref={fotoInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    setFotoFiles(e.target.files ? Array.from(e.target.files) : []);
                    setFotoError(null);
                  }}
                  className="w-full rounded-2xl border border-slate-200/80 px-3 py-2 text-xs file:mr-3 file:rounded-xl file:border-0 file:bg-cyan-400/20 file:px-3 file:py-1 file:text-[#67f3d5] file:font-bold file:cursor-pointer"
                />
              </div>
            </div>

            {fotoKategori === "Individu" && (
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Keterangan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={fotoKeterangan}
                  onChange={(e) => setFotoKeterangan(e.target.value)}
                  placeholder="Contoh: Sesi konseling akademik bulan Oktober"
                  className="w-full rounded-2xl border border-slate-200/80 px-3.5 py-2.5 text-xs"
                />
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={uploading || fotoFiles.length === 0}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-bold disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>
                  {uploading
                    ? "Mengunggah..."
                    : fotoFiles.length > 1
                      ? `Unggah ${fotoFiles.length} Foto`
                      : "Unggah Foto"}
                </span>
              </button>
            </div>
          </form>

          {/* Galeri Foto Kelompok */}
          <div className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Foto Bimbingan Kelompok ({fotoKelompok.length})
              </h3>
              <span className="text-[11px] text-slate-400">Ditampilkan 2 kolom di dokumen</span>
            </div>
            {loadingFoto ? (
              <div className="py-8 text-center text-xs text-slate-400">Memuat foto...</div>
            ) : fotoKelompok.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Belum ada foto bimbingan kelompok pada periode ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fotoKelompok.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-2xl border border-cyan-200/20 overflow-hidden bg-[#052c3b]/70 flex flex-col"
                  >
                    <img
                      src={buildUrl(f.url)}
                      alt={f.keterangan || "Foto Kelompok"}
                      className="w-full h-52 object-cover"
                    />
                    <div className="p-3 flex items-center justify-between gap-2 text-xs">
                      <span className="text-cyan-50 font-medium truncate">
                        {f.keterangan || "Dokumentasi Kelompok"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteFoto(f.id)}
                        title="Hapus Foto"
                        className="p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-xl cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Galeri Foto Individu */}
          <div className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Foto Bimbingan Individu ({fotoIndividu.length})
              </h3>
              <span className="text-[11px] text-slate-400">Ditampilkan 3 kolom di dokumen</span>
            </div>
            {loadingFoto ? (
              <div className="py-8 text-center text-xs text-slate-400">Memuat foto...</div>
            ) : fotoIndividu.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Belum ada foto bimbingan individu pada periode ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {fotoIndividu.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-2xl border border-cyan-200/20 overflow-hidden bg-[#052c3b]/70 flex flex-col"
                  >
                    <img
                      src={buildUrl(f.url)}
                      alt={f.nama_siswa || f.keterangan || "Foto Individu"}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-3 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        {f.nama_siswa && (
                          <div className="font-bold text-white truncate">{f.nama_siswa}</div>
                        )}
                        <div className="text-[11px] text-cyan-200/75 truncate">
                          {f.keterangan || (f.nama_siswa ? "Dokumentasi Individu" : "Tanpa keterangan")}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteFoto(f.id)}
                        title="Hapus Foto"
                        className="p-1.5 text-rose-300 hover:bg-rose-500/20 rounded-xl cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
