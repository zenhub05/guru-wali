"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Users,
  MessageSquareHeart,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  Calendar,
} from "lucide-react";
import { api } from "@/lib/api";
import type { DashboardStats, Siswa, PaginatedList } from "@/lib/types";
import { StatCard } from "@/components/stat-card";
import { StatusBarChart } from "@/components/charts/status-bar";
import { TrenLineChart } from "@/components/charts/tren-line.tsx";
import { JenisDonutChart } from "@/components/charts/jenis-donut";
import { PeriodeFilter } from "@/components/periode-filter";
import { StatusBadge } from "@/components/status-badge.tsx";
import { formatDate } from "@/lib/format";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [tahunAjaran, setTahunAjaran] = useState<string | undefined>(undefined);
  const [semester, setSemester] = useState<string | undefined>(undefined);
  const [kelas, setKelas] = useState<string>("");
  const [kelasList, setKelasList] = useState<string[]>([]);

  // Fetch classes for filter dropdown
  useEffect(() => {
    api
      .get<PaginatedList<Siswa>>("/api/siswa")
      .then((res) => {
        const set = new Set<string>();
        (res.items || []).forEach((s) => {
          if (s.kelas) set.add(s.kelas);
        });
        setKelasList(Array.from(set).sort());
      })
      .catch(() => {});
  }, []);

  const fetchDashboard = () => {
    setLoading(true);
    api
      .get<DashboardStats>("/api/dashboard", {
        tahun_ajaran: tahunAjaran,
        semester: semester,
        kelas: kelas || undefined,
      })
      .then((data) => setStats(data))
      .catch((err) => console.error("Error fetching dashboard:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
  }, [tahunAjaran, semester, kelas]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Ringkasan statistik pendampingan siswa dan monitoring wali kelas.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-slate-200 shadow-xs">
          <PeriodeFilter
            onChange={({ tahun_ajaran, semester }) => {
              setTahunAjaran(tahun_ajaran);
              setSemester(semester);
            }}
          />

          <select
            value={kelas}
            onChange={(e) => setKelas(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
          >
            <option value="">Semua Kelas</option>
            {kelasList.map((k) => (
              <option key={k} value={k}>
                Kelas {k}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && !stats ? (
        <div className="py-16 text-center text-xs text-slate-400 bg-white rounded-lg border border-slate-200">
          Memuat data statistik...
        </div>
      ) : stats ? (
        <>
          {/* 4 Stat Cards */}
          <div className="grid grid-cols-4 gap-4">
            <StatCard
              title="Total Siswa"
              value={stats.total_siswa}
              subtitle="Siswa aktif terdaftar"
              icon={Users}
              variant="blue"
            />
            <StatCard
              title="Bimbingan Periode Ini"
              value={stats.total_bimbingan}
              subtitle="Total sesi bimbingan"
              icon={MessageSquareHeart}
              variant="default"
            />
            <StatCard
              title="Butuh Bantuan"
              value={stats.butuh_bantuan}
              subtitle="Perlu intervensi khusus"
              icon={AlertTriangle}
              variant="danger"
            />
            <StatCard
              title="Belum Dibimbing"
              value={stats.belum_dibimbing}
              subtitle="Belum ada riwayat"
              icon={HelpCircle}
              variant="warning"
            />
          </div>

          {/* 3 Charts */}
          <div className="grid grid-cols-3 gap-4">
            <StatusBarChart
              data={stats.status_dist}
              belumDibimbing={stats.belum_dibimbing}
            />
            <TrenLineChart data={stats.tren_bulanan} />
            <JenisDonutChart data={stats.jenis_dist} />
          </div>

          {/* 2 Summary Tables */}
          <div className="grid grid-cols-2 gap-4">
            {/* Terakhir Dibimbing */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800">5 Terakhir Dibimbing</h3>
                <Link
                  href="/bimbingan"
                  className="text-[11px] font-semibold text-blue-800 hover:underline"
                >
                  Lihat Semua
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 font-semibold text-[11px] bg-slate-50/50">
                      <th className="py-2 px-3">Nama Siswa</th>
                      <th className="py-2 px-3 w-24">Kelas</th>
                      <th className="py-2 px-3 w-28">Tanggal</th>
                      <th className="py-2 px-3 w-28 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.terakhir_dibimbing.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400">
                          Belum ada data bimbingan.
                        </td>
                      </tr>
                    ) : (
                      stats.terakhir_dibimbing.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70 h-9">
                          <td className="py-1.5 px-3 font-medium text-slate-900 truncate max-w-[160px]">
                            <Link href={`/siswa/${item.id}`} className="hover:text-blue-800">
                              {item.nama}
                            </Link>
                          </td>
                          <td className="py-1.5 px-3 text-slate-600">{item.kelas}</td>
                          <td className="py-1.5 px-3 text-slate-500">{formatDate(item.tanggal)}</td>
                          <td className="py-1.5 px-3 text-center">
                            <StatusBadge status={item.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Paling Butuh Perhatian */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800">5 Paling Butuh Perhatian</h3>
                <Link
                  href="/siswa"
                  className="text-[11px] font-semibold text-blue-800 hover:underline"
                >
                  Lihat Semua
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 font-semibold text-[11px] bg-slate-50/50">
                      <th className="py-2 px-3">Nama Siswa</th>
                      <th className="py-2 px-3 w-24">Kelas</th>
                      <th className="py-2 px-3 w-28">Terakhir</th>
                      <th className="py-2 px-3 w-28 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.perlu_perhatian.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400">
                          Tidak ada siswa dalam kategori perhatian khusus.
                        </td>
                      </tr>
                    ) : (
                      stats.perlu_perhatian.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70 h-9">
                          <td className="py-1.5 px-3 font-medium text-slate-900 truncate max-w-[160px]">
                            <Link href={`/siswa/${item.id}`} className="hover:text-blue-800">
                              {item.nama}
                            </Link>
                          </td>
                          <td className="py-1.5 px-3 text-slate-600">{item.kelas}</td>
                          <td className="py-1.5 px-3 text-slate-500">
                            {formatDate(item.tanggal_terakhir)}
                          </td>
                          <td className="py-1.5 px-3 text-center">
                            <StatusBadge status={item.status_terakhir} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
