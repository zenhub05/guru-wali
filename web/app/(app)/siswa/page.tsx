"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Search, Users, ExternalLink, ArrowUpDown } from "lucide-react";
import { api } from "@/lib/api";
import type { Siswa, PaginatedList } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge.tsx";
import { formatDate } from "@/lib/format";

export default function SiswaPage() {
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedKelas, setSelectedKelas] = useState("");

  const fetchSiswa = () => {
    setLoading(true);
    api
      .get<PaginatedList<Siswa>>("/api/siswa", {
        q: search.trim() || undefined,
        kelas: selectedKelas || undefined,
      })
      .then((data) => setSiswaList(data.items || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSiswa();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, selectedKelas]);

  // Extract distinct classes from returned students
  const kelasOptions = useMemo(() => {
    const set = new Set<string>();
    siswaList.forEach((s) => {
      if (s.kelas) set.add(s.kelas);
    });
    return Array.from(set).sort();
  }, [siswaList]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Data Siswa</h1>
          <p className="text-sm text-slate-500 mt-1">
            Daftar siswa dan pantauan status pendampingan terkini.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-sm">
          <Users className="w-4 h-4 text-blue-800" />
          <span>{siswaList.length} Siswa Terdaftar</span>
        </div>
      </div>

      {/* Filter & Toolbar */}
      <div className="flex items-center justify-between gap-4 bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama atau NIS..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedKelas}
            onChange={(e) => setSelectedKelas(e.target.value)}
            aria-label="Filter Kelas"
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
          >
            <option value="">Semua Kelas</option>
            {kelasOptions.map((k) => (
              <option key={k} value={k}>
                Kelas {k}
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
              <th className="py-2.5 px-4 w-28">NIS</th>
              <th className="py-2.5 px-4">Nama Siswa</th>
              <th className="py-2.5 px-4 w-28">Kelas</th>
              <th className="py-2.5 px-4 w-16 text-center">L/P</th>
              <th className="py-2.5 px-4 w-36">Status Terakhir</th>
              <th className="py-2.5 px-4 w-36">Tanggal Bimbingan</th>
              <th className="py-2.5 px-4 w-24 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  Memuat data siswa...
                </td>
              </tr>
            ) : siswaList.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  Tidak ada data siswa yang cocok.
                </td>
              </tr>
            ) : (
              siswaList.map((siswa, idx) => (
                <tr
                  key={siswa.id}
                  className="hover:bg-slate-50/80 transition-colors h-10 text-slate-700"
                >
                  <td className="py-2 px-4 text-center text-slate-400">{idx + 1}</td>
                  <td className="py-2 px-4 font-mono text-slate-600">{siswa.nis}</td>
                  <td className="py-2 px-4 font-medium text-slate-900">
                    <Link
                      href={`/siswa/${siswa.id}`}
                      className="hover:text-blue-800 hover:underline"
                    >
                      {siswa.nama}
                    </Link>
                  </td>
                  <td className="py-2 px-4 text-slate-600">{siswa.kelas}</td>
                  <td className="py-2 px-4 text-center text-slate-500">
                    {siswa.jenis_kelamin || "-"}
                  </td>
                  <td className="py-2 px-4">
                    <StatusBadge status={siswa.status_terakhir} />
                  </td>
                  <td className="py-2 px-4 text-slate-500">
                    {formatDate(siswa.tanggal_terakhir)}
                  </td>
                  <td className="py-2 px-4 text-right">
                    <Link
                      href={`/siswa/${siswa.id}`}
                      className="inline-flex items-center gap-1 text-blue-800 hover:text-blue-900 font-semibold hover:underline"
                    >
                      <span>Detail</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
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
