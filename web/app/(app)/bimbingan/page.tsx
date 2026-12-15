"use client";

import { useEffect, useState, Suspense, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Plus, X, Pencil, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import type { Bimbingan, PaginatedList } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge.tsx";
import { PeriodeFilter } from "@/components/periode-filter";
import { BimbinganForm } from "@/components/forms/bimbingan-form.tsx";
import { AppHeader } from "@/components/app-header";
import { formatDate } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";

function BimbinganPageContent() {
  const searchParams = useSearchParams();
  const siswaIdParam = searchParams.get("siswa_id");

  const [bimbinganList, setBimbinganList] = useState<Bimbingan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(Boolean(siswaIdParam));
  const [editingItem, setEditingItem] = useState<Bimbingan | null>(null);
  const [tahunAjaran, setTahunAjaran] = useState<string | undefined>(undefined);
  const [semester, setSemester] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const tableRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!bimbinganList.length || !tableRef.current) return;
      gsap.fromTo(
        ".bimbingan-row-item",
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
    { dependencies: [bimbinganList], scope: tableRef }
  );

  const fetchBimbingan = () => {
    setLoading(true);
    api
      .get<PaginatedList<Bimbingan>>("/api/bimbingan", {
        tahun_ajaran: tahunAjaran,
        semester: semester,
        status: statusFilter || undefined,
        siswa_id: siswaIdParam ? parseInt(siswaIdParam, 10) : undefined,
      })
      .then((data) => setBimbinganList(data.items || []))
      .catch((err) => console.error("Error loading bimbingan list:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBimbingan();
  }, [tahunAjaran, semester, statusFilter, siswaIdParam]);

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingItem(null);
    fetchBimbingan();
  };

  const handleDelete = async (item: Bimbingan) => {
    if (!confirm("Hapus catatan bimbingan ini?")) return;
    try {
      await api.del(`/api/bimbingan/${item.id}`);
      fetchBimbingan();
    } catch (err) {
      console.error("Error deleting bimbingan:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <AppHeader breadcrumb="Layanan Bimbingan" />

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">Layanan Bimbingan</h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Catatan pendampingan berkala dan riwayat tindak lanjut siswa.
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
          <span>{showForm ? "Tutup Form" : "Tambah Bimbingan Baru"}</span>
        </button>
      </div>

      {/* Form Drawer / Container */}
      {showForm && (
        <div className="flex justify-center py-2 animate-in fade-in duration-200">
          <BimbinganForm
            initialSiswaId={siswaIdParam ? parseInt(siswaIdParam, 10) : undefined}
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
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-2xl border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 cursor-pointer transition-all"
          >
            <option value="">Semua Status</option>
            <option value="Baik">Baik</option>
            <option value="Perlu Perhatian">Perlu Perhatian</option>
            <option value="Butuh Bantuan">Butuh Bantuan</option>
          </select>
        </div>
      </div>

      {/* Modern Table Container */}
      <div ref={tableRef} className="bg-white rounded-3xl border border-slate-100 p-4 sm:p-6 shadow-xs overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-3 w-12 text-center">No</th>
              <th className="py-3 px-3 w-28">Tanggal</th>
              <th className="py-3 px-3 w-48">Siswa</th>
              <th className="py-3 px-3 w-40">Jenis Bimbingan</th>
              <th className="py-3 px-3">Permasalahan</th>
              <th className="py-3 px-3">Tindak Lanjut</th>
              <th className="py-3 px-3 w-32 text-center">Status</th>
              <th className="py-3 px-3 w-24 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                  Memuat data bimbingan...
                </td>
              </tr>
            ) : bimbinganList.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                  Tidak ada data bimbingan pada filter ini.
                </td>
              </tr>
            ) : (
              bimbinganList.map((item, idx) => (
                <tr key={item.id} className="bimbingan-row-item hover:bg-slate-50/70 transition-colors h-14 text-slate-700">
                  <td className="py-2.5 px-3 text-center text-slate-400 font-medium">{idx + 1}</td>
                  <td className="py-2.5 px-3 text-slate-600 font-semibold whitespace-nowrap">
                    {formatDate(item.tanggal)}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-violet-50 text-violet-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {(item.nama_siswa || item.siswa?.nama || "S").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <Link
                          href={`/siswa/${item.siswa_id || item.siswa?.id}`}
                          className="font-bold text-slate-900 hover:text-violet-700 transition-colors block truncate max-w-[160px]"
                        >
                          {item.nama_siswa || item.siswa?.nama || "-"}
                        </Link>
                        <div className="text-[10px] text-slate-400 font-mono font-medium">
                          {item.kelas || item.siswa?.kelas || "-"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="text-[11px] font-bold text-slate-800">
                      {item.jenis}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 leading-relaxed max-w-xs break-words">
                    {item.catatan || item.permasalahan}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 leading-relaxed max-w-xs break-words">
                    {item.tindak_lanjut}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <StatusBadge status={item.status} />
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
                        title="Edit Bimbingan"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        title="Hapus Bimbingan"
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

export default function BimbinganPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs font-semibold text-slate-400">Memuat halaman...</div>}>
      <BimbinganPageContent />
    </Suspense>
  );
}
