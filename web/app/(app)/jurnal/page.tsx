"use client";

import { useEffect, useState, Suspense } from "react";
import { Plus, X, BookOpen, Calendar, Clock, Users, ArrowUpDown } from "lucide-react";
import { api } from "@/lib/api";
import type { Jurnal, JurnalListResponse } from "@/lib/types";
import { PeriodeFilter } from "@/components/periode-filter";
import { JurnalForm } from "@/components/forms/jurnal-form.tsx";
import { formatDate } from "@/lib/format";

function JurnalPageContent() {
  const [jurnalList, setJurnalList] = useState<Jurnal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [tahunAjaran, setTahunAjaran] = useState<string | undefined>(undefined);
  const [semester, setSemester] = useState<string | undefined>(undefined);
  const [bulan, setBulan] = useState<number | undefined>(undefined);

  const fetchJurnal = () => {
    setLoading(true);
    api
      .get<JurnalListResponse>("/api/jurnal", {
        tahun_ajaran: tahunAjaran,
        semester: semester,
        bulan: bulan || undefined,
        limit: 100,
      })
      .then((data) => setJurnalList(data.items || []))
      .catch((err) => console.error("Error fetching jurnal:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchJurnal();
  }, [tahunAjaran, semester, bulan]);

  const handleFormSuccess = () => {
    setShowForm(false);
    fetchJurnal();
  };

  const bulanOptions = [
    { value: 1, label: "Januari" },
    { value: 2, label: "Februari" },
    { value: 3, label: "Maret" },
    { value: 4, label: "April" },
    { value: 5, label: "Mei" },
    { value: 6, label: "Juni" },
    { value: 7, label: "Juli" },
    { value: 8, label: "Agustus" },
    { value: 9, label: "September" },
    { value: 10, label: "Oktober" },
    { value: 11, label: "November" },
    { value: 12, label: "Desember" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Jurnal Guru Wali</h1>
          <p className="text-sm text-slate-500 mt-1">
            Catatan log harian pelaksanaan kegiatan dan pendampingan siswa.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 bg-blue-800 text-white px-4 py-2 rounded-md text-xs font-semibold hover:bg-blue-900 transition-colors shadow-sm"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? "Tutup Form" : "Tambah Entri Jurnal"}</span>
        </button>
      </div>

      {/* Form Drawer */}
      {showForm && (
        <div className="flex justify-center bg-slate-100/70 p-6 rounded-lg border border-slate-200">
          <JurnalForm
            onSuccess={handleFormSuccess}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="flex items-center justify-between gap-4 bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
        <PeriodeFilter
          onChange={({ tahun_ajaran, semester }) => {
            setTahunAjaran(tahun_ajaran);
            setSemester(semester);
          }}
        />

        <div className="flex items-center gap-2">
          <select
            value={bulan ?? ""}
            onChange={(e) => setBulan(e.target.value ? parseInt(e.target.value, 10) : undefined)}
            aria-label="Filter Bulan"
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
          >
            <option value="">Semua Bulan</option>
            {bulanOptions.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-4 w-12 text-center">No</th>
              <th className="py-2.5 px-4 w-32">Tanggal & Waktu</th>
              <th className="py-2.5 px-4 w-44">Sasaran</th>
              <th className="py-2.5 px-4 w-36">Fokus</th>
              <th className="py-2.5 px-4">Topik / Uraian Kegiatan</th>
              <th className="py-2.5 px-4">Tindak Lanjut</th>
              <th className="py-2.5 px-4 w-20 text-center">Durasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  Memuat data jurnal...
                </td>
              </tr>
            ) : jurnalList.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  Tidak ada catatan jurnal pada periode ini.
                </td>
              </tr>
            ) : (
              jurnalList.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors text-slate-700">
                  <td className="py-2.5 px-4 text-center text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-slate-900">{formatDate(item.tanggal)}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{item.waktu ? item.waktu.slice(0, 5) : "-"}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-4">
                    {item.nama_siswa ? (
                      <span className="font-semibold text-slate-900">{item.nama_siswa}</span>
                    ) : (
                      <span className="font-medium text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {item.kelompok}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-800">{item.fokus}</td>
                  <td className="py-2.5 px-4 text-slate-600 leading-relaxed max-w-xs break-words">
                    {item.topik}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 leading-relaxed max-w-xs break-words">
                    {item.tindak_lanjut}
                  </td>
                  <td className="py-2.5 px-4 text-center font-mono text-slate-600">
                    {item.durasi_menit}m
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function JurnalPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-xs text-slate-400">Memuat halaman...</div>}>
      <JurnalPageContent />
    </Suspense>
  );
}

