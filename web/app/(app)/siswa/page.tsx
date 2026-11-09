"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { Search, Users, ExternalLink, ChevronRight, User } from "lucide-react";
import { api } from "@/lib/api";
import type { Siswa, PaginatedList } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge.tsx";
import { AppHeader } from "@/components/app-header";
import { formatDate } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";

export default function SiswaPage() {
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedKelas, setSelectedKelas] = useState("");
  const tableRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!siswaList.length || !tableRef.current) return;
      gsap.fromTo(
        ".siswa-row-item",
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
    { dependencies: [siswaList], scope: tableRef }
  );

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
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <AppHeader breadcrumb="Data Siswa" />

      {/* Title & Stats Row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">Data Siswa</h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Daftar lengkap siswa binaan dan pantauan status pendampingan terkini.
          </p>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-100 px-4 py-2 rounded-2xl shadow-xs">
          <div className="w-6 h-6 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
            <Users className="w-3.5 h-3.5" />
          </div>
          <span>{siswaList.length} Siswa Terdaftar</span>
        </div>
      </div>

      {/* Filter & Toolbar Card */}
      <div className="flex items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama atau NIS siswa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/60 pl-10 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedKelas}
            onChange={(e) => setSelectedKelas(e.target.value)}
            aria-label="Filter Kelas"
            className="rounded-2xl border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 cursor-pointer transition-all"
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

      {/* Modern Table Container */}
      <div ref={tableRef} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-3 w-12 text-center">No</th>
              <th className="py-3 px-3 w-28">NIS</th>
              <th className="py-3 px-3">Nama Siswa</th>
              <th className="py-3 px-3 w-28">Kelas</th>
              <th className="py-3 px-3 w-16 text-center">L/P</th>
              <th className="py-3 px-3 w-36 text-center">Status Terakhir</th>
              <th className="py-3 px-3 w-36">Tanggal Bimbingan</th>
              <th className="py-3 px-3 w-24 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                  Memuat data siswa...
                </td>
              </tr>
            ) : siswaList.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                  Tidak ada data siswa yang cocok dengan filter.
                </td>
              </tr>
            ) : (
              siswaList.map((siswa, idx) => (
                <tr
                  key={siswa.id}
                  className="siswa-row-item hover:bg-slate-50/70 transition-colors h-12 text-slate-700"
                >
                  <td className="py-2.5 px-3 text-center text-slate-400 font-medium">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600 font-semibold">{siswa.nis}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    <Link
                      href={`/siswa/${siswa.id}`}
                      className="hover:text-violet-700 transition-colors inline-flex items-center gap-2.5"
                    >
                      <div className="w-6 h-6 rounded-full bg-violet-50 text-violet-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {siswa.nama.charAt(0).toUpperCase()}
                      </div>
                      <span className="truncate max-w-[220px]">{siswa.nama}</span>
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 font-medium">{siswa.kelas}</td>
                  <td className="py-2.5 px-3 text-center text-slate-500 font-semibold">
                    {siswa.jenis_kelamin || "-"}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <StatusBadge status={siswa.status_terakhir} />
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 font-medium">
                    {formatDate(siswa.tanggal_terakhir)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <Link
                      href={`/siswa/${siswa.id}`}
                      className="inline-flex items-center gap-1 text-violet-600 hover:text-violet-800 font-bold bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-xl transition-colors"
                    >
                      <span>Detail</span>
                      <ChevronRight className="w-3.5 h-3.5" />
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
