"use client";

import { useEffect, useState, useRef } from "react";
import { FileText, Download, Eye, FileSpreadsheet, Printer, X, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import type { Siswa, PaginatedList } from "@/lib/types";
import { PeriodeFilter } from "@/components/periode-filter";
import { SiswaCombobox } from "@/components/siswa-combobox";
import { laporanHref, type LaporanParams } from "@/lib/laporan.ts";
import { AppHeader } from "@/components/app-header";
import { gsap, useGSAP } from "@/lib/gsap";

export default function LaporanPage() {
  const [scope, setScope] = useState<"siswa" | "kelas" | "jurnal">("siswa");
  const [siswaId, setSiswaId] = useState<number | null>(null);
  const [kelas, setKelas] = useState("");
  const [kelasList, setKelasList] = useState<string[]>([]);
  const [tahunAjaran, setTahunAjaran] = useState<string | undefined>(undefined);
  const [semester, setSemester] = useState<string | undefined>(undefined);
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const laporanRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!laporanRef.current) return;
      gsap.fromTo(
        ".laporan-scope-card",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.05,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "all",
        }
      );
    },
    { scope: laporanRef }
  );

  useEffect(() => {
    api
      .get<PaginatedList<Siswa>>("/api/siswa")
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

  const currentHref = laporanHref({
    scope,
    siswaId: siswaId || undefined,
    kelas: kelas || undefined,
    tahun_ajaran: tahunAjaran,
    semester: semester,
    dari: dari || undefined,
    sampai: sampai || undefined,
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
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    const url = new URL("/api/laporan/export.xlsx", baseUrl);
    if (tahunAjaran) url.searchParams.set("tahun_ajaran", tahunAjaran);
    if (semester) url.searchParams.set("semester", semester);
    if (kelas) url.searchParams.set("kelas", kelas);
    window.open(url.toString(), "_blank");
  };

  return (
    <div ref={laporanRef} className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <AppHeader breadcrumb="Cetak Laporan" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">
            Cetak Laporan & Ekspor Data
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Hasilkan lembar rekapitulasi bimbingan resmi (PDF) dan berkas spreadsheet (Excel).
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadExcel}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Ekspor Semua ke Excel (.xlsx)</span>
        </button>
      </div>

      {/* Configuration Card */}
      <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xs space-y-6">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-100">
            Pilih Format Dokumen Laporan
          </h2>
        </div>

        {/* Scope Selector */}
        <div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { id: "siswa", label: "Laporan Individu Siswa", desc: "Rekap riwayat konseling bimbingan per siswa" },
              { id: "kelas", label: "Rekapitulasi Kelas", desc: "Daftar status perkembangan seluruh siswa satu kelas" },
              { id: "jurnal", label: "Jurnal Kegiatan Guru Wali", desc: "Buku harian log operasional kegiatan pendampingan" },
            ].map((item) => (
              <label
                key={item.id}
                onClick={() => {
                  setScope(item.id as "siswa" | "kelas" | "jurnal");
                  setPreviewUrl(null);
                }}
                className={`laporan-scope-card cursor-pointer rounded-2xl p-4 flex flex-col justify-between transition-all border ${
                  scope === item.id
                    ? "border-violet-600 bg-violet-50/40 shadow-xs"
                    : "border-slate-100 hover:border-slate-200 bg-slate-50/40 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-bold ${scope === item.id ? "text-violet-950" : "text-slate-800"}`}>
                    {item.label}
                  </span>
                  <input
                    type="radio"
                    name="scope"
                    checked={scope === item.id}
                    onChange={() => {}}
                    className="accent-violet-600"
                  />
                </div>
                <span className="text-[11px] text-slate-400 font-medium leading-relaxed">{item.desc}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Dynamic Filters depending on Scope */}
        <div className="grid grid-cols-3 gap-5 pt-2">
          {scope === "siswa" && (
            <div className="col-span-1">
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
            <div className="col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Pilih Kelas <span className="text-rose-500">*</span>
              </label>
              <select
                value={kelas}
                onChange={(e) => {
                  setKelas(e.target.value);
                  setPreviewUrl(null);
                }}
                className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs cursor-pointer"
              >
                {kelasList.map((k) => (
                  <option key={k} value={k}>
                    Kelas {k}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="col-span-1">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Tahun Ajaran & Semester
            </label>
            <PeriodeFilter
              onChange={({ tahun_ajaran, semester }) => {
                setTahunAjaran(tahun_ajaran);
                setSemester(semester);
                setPreviewUrl(null);
              }}
            />
          </div>

          <div className="col-span-1">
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
                className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs"
              />
              <span className="text-xs text-slate-400 font-medium">s/d</span>
              <input
                type="date"
                value={sampai}
                onChange={(e) => {
                  setSampai(e.target.value);
                  setPreviewUrl(null);
                }}
                className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 px-3 py-2 text-xs text-slate-800 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-100">
          <button
            type="button"
            onClick={handlePreview}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-slate-600" />
            <span>Pratinjau PDF</span>
          </button>

          <a
            href={currentHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Buka / Cetak PDF</span>
          </a>
        </div>
      </div>

      {/* PDF Preview Iframe Card */}
      {previewUrl && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-6 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-800">Pratinjau Dokumen PDF Resmi</span>
            <button
              onClick={() => setPreviewUrl(null)}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 px-2 py-1 rounded-lg hover:bg-slate-50 cursor-pointer"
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
    </div>
  );
}
