"use client";

import { useEffect, useState, Suspense, useRef } from "react";
import { Plus, X, Clock, Pencil, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import type { Jurnal, JurnalListResponse } from "@/lib/types";
import { PeriodeFilter } from "@/components/periode-filter";
import { JurnalForm } from "@/components/forms/jurnal-form.tsx";
import { AppHeader } from "@/components/app-header";
import { formatDate } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";

function JurnalPageContent() {
  const [jurnalList, setJurnalList] = useState<Jurnal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Jurnal | null>(null);
  const [tahunAjaran, setTahunAjaran] = useState<string | undefined>(undefined);
  const [semester, setSemester] = useState<string | undefined>(undefined);
  const [bulan, setBulan] = useState<string>("");
  const tableRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!jurnalList.length || !tableRef.current) return;
      gsap.fromTo(
        ".jurnal-row-item",
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.02,
          duration: 0.3,
          ease: "power2.out",
          clearProps: "all",
        }
      );
    },
    { dependencies: [jurnalList], scope: tableRef }
  );

  const fetchJurnal = () => {
    setLoading(true);
    api
      .get<JurnalListResponse>("/api/jurnal", {
        tahun_ajaran: tahunAjaran,
        semester: semester,
        bulan: bulan || undefined,
        page_size: 100,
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
    setEditingItem(null);
    fetchJurnal();
  };

  const handleDelete = async (item: Jurnal) => {
    if (!confirm("Hapus entri jurnal ini?")) return;
    try {
      await api.del(`/api/jurnal/${item.id}`);
      fetchJurnal();
    } catch (err) {
      console.error("Error deleting jurnal:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <AppHeader breadcrumb="Jurnal Guru Wali" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">Jurnal Guru Wali</h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Catatan log harian pelaksanaan kegiatan dan pendampingan siswa.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              setEditingItem(null);
            } else {
              setEditingItem(null);
              setShowForm(true);
            }
          }}
          className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? "Tutup Form" : "Tambah Entri Jurnal"}</span>
        </button>
      </div>

      {/* Form Drawer */}
      {showForm && (
        <div className="flex justify-center py-2 animate-in fade-in duration-200">
          <JurnalForm
            initialData={editingItem}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setShowForm(false);
              setEditingItem(null);
            }}
          />
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs">
        <PeriodeFilter
          onChange={({ tahun_ajaran, semester }) => {
            setTahunAjaran(tahun_ajaran);
            setSemester(semester);
          }}
        />

        <div className="flex items-center gap-2">
          <input
            type="month"
            value={bulan}
            onChange={(e) => setBulan(e.target.value)}
            aria-label="Filter Bulan"
            className="rounded-2xl border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 cursor-pointer transition-all"
          />
          {bulan && (
            <button
              type="button"
              onClick={() => setBulan("")}
              className="px-3 py-2 rounded-2xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Modern Table Container */}
      <div ref={tableRef} className="bg-white rounded-3xl border border-slate-100 p-4 sm:p-6 shadow-xs overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-3 w-12 text-center">No</th>
              <th className="py-3 px-3 w-36">Tanggal & Waktu</th>
              <th className="py-3 px-3 w-48">Sasaran</th>
              <th className="py-3 px-3 w-40">Fokus</th>
              <th className="py-3 px-3">Topik / Uraian Kegiatan</th>
              <th className="py-3 px-3">Tindak Lanjut</th>
              <th className="py-3 px-3 w-24 text-center">Durasi</th>
              <th className="py-3 px-3 w-24 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                  Memuat data jurnal...
                </td>
              </tr>
            ) : jurnalList.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                  Tidak ada catatan jurnal pada periode ini.
                </td>
              </tr>
            ) : (
              jurnalList.map((item, idx) => (
                <tr key={item.id} className="jurnal-row-item hover:bg-slate-50/70 transition-colors h-14 text-slate-700">
                  <td className="py-2.5 px-3 text-center text-slate-400 font-medium">{idx + 1}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-900">{formatDate(item.tanggal)}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 font-medium">
                      <Clock className="w-3 h-3 text-violet-500" />
                      <span>{item.waktu ? item.waktu.slice(0, 5) : "-"}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    {item.nama_siswa ? (
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-violet-50 text-violet-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                          {item.nama_siswa.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-900 truncate max-w-[150px]">{item.nama_siswa}</span>
                      </div>
                    ) : (
                      <span className="font-bold text-violet-700 bg-violet-50 px-2.5 py-1 rounded-xl text-[11px]">
                        {item.kelompok}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{item.fokus}</td>
                  <td className="py-2.5 px-3 text-slate-600 leading-relaxed max-w-xs break-words">
                    {item.topik}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 leading-relaxed max-w-xs break-words">
                    {item.tindak_lanjut}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="font-mono text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl">
                      {item.durasi_menit}m
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          setShowForm(true);
                        }}
                        className="p-1.5 text-slate-500 hover:text-violet-700 hover:bg-violet-50 rounded-xl transition-colors cursor-pointer"
                        title="Edit Jurnal"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        title="Hapus Jurnal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
    <Suspense fallback={<div className="py-12 text-center text-xs font-semibold text-slate-400">Memuat halaman...</div>}>
      <JurnalPageContent />
    </Suspense>
  );
}
