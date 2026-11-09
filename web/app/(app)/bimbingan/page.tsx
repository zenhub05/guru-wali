"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Plus, X, Search, Filter, MessageSquareHeart } from "lucide-react";
import { api } from "@/lib/api";
import type { Bimbingan } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge.tsx";
import { PeriodeFilter } from "@/components/periode-filter";
import { BimbinganForm } from "@/components/forms/bimbingan-form.tsx";
import { formatDate } from "@/lib/format";

function BimbinganPageContent() {
  const searchParams = useSearchParams();
  const siswaIdParam = searchParams.get("siswa_id");

  const [bimbinganList, setBimbinganList] = useState<Bimbingan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(Boolean(siswaIdParam));
  const [tahunAjaran, setTahunAjaran] = useState<string | undefined>(undefined);
  const [semester, setSemester] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string>("");

  const fetchBimbingan = () => {
    setLoading(true);
    api
      .get<Bimbingan[]>("/api/bimbingan", {
        tahun_ajaran: tahunAjaran,
        semester: semester,
        status: statusFilter || undefined,
        siswa_id: siswaIdParam ? parseInt(siswaIdParam, 10) : undefined,
      })
      .then((data) => setBimbinganList(data))
      .catch((err) => console.error("Error loading bimbingan list:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBimbingan();
  }, [tahunAjaran, semester, statusFilter, siswaIdParam]);

  const handleFormSuccess = () => {
    setShowForm(false);
    fetchBimbingan();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Layanan Bimbingan</h1>
          <p className="text-sm text-slate-500 mt-1">
            Catatan pendampingan dan riwayat tindak lanjut siswa.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 bg-blue-800 text-white px-4 py-2 rounded-md text-xs font-semibold hover:bg-blue-900 transition-colors shadow-sm"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? "Tutup Form" : "Tambah Bimbingan Baru"}</span>
        </button>
      </div>

      {/* Form Drawer / Container */}
      {showForm && (
        <div className="flex justify-center bg-slate-100/70 p-6 rounded-lg border border-slate-200">
          <BimbinganForm
            initialSiswaId={siswaIdParam ? parseInt(siswaIdParam, 10) : undefined}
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
          >
            <option value="">Semua Status</option>
            <option value="Baik">Baik</option>
            <option value="Perlu Perhatian">Perlu Perhatian</option>
            <option value="Butuh Bantuan">Butuh Bantuan</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-4 w-12 text-center">No</th>
              <th className="py-2.5 px-4 w-28">Tanggal</th>
              <th className="py-2.5 px-4 w-44">Siswa</th>
              <th className="py-2.5 px-4 w-36">Jenis Bimbingan</th>
              <th className="py-2.5 px-4">Permasalahan</th>
              <th className="py-2.5 px-4">Tindak Lanjut</th>
              <th className="py-2.5 px-4 w-32 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  Memuat data bimbingan...
                </td>
              </tr>
            ) : bimbinganList.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  Tidak ada data bimbingan pada filter ini.
                </td>
              </tr>
            ) : (
              bimbinganList.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors text-slate-700">
                  <td className="py-2.5 px-4 text-center text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 px-4 text-slate-600 font-medium whitespace-nowrap">
                    {formatDate(item.tanggal)}
                  </td>
                  <td className="py-2.5 px-4">
                    {item.siswa ? (
                      <div>
                        <Link
                          href={`/siswa/${item.siswa.id}`}
                          className="font-semibold text-slate-900 hover:text-blue-800 hover:underline"
                        >
                          {item.siswa.nama}
                        </Link>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {item.siswa.kelas}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-800">{item.jenis}</td>
                  <td className="py-2.5 px-4 text-slate-600 leading-relaxed max-w-xs break-words">
                    {item.permasalahan}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 leading-relaxed max-w-xs break-words">
                    {item.tindak_lanjut}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <StatusBadge status={item.status} />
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
    <Suspense fallback={<div className="py-8 text-center text-xs text-slate-400">Memuat halaman...</div>}>
      <BimbinganPageContent />
    </Suspense>
  );
}
