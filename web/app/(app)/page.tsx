"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  Users,
  MessageSquareHeart,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  Info,
  Plus,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import type { DashboardStats, Siswa, PaginatedList, Guru } from "@/lib/types";
import { StatCard } from "@/components/stat-card";
import { StatusBarChart } from "@/components/charts/status-bar";
import { TrenLineChart } from "@/components/charts/tren-line.tsx";
import { JenisDonutChart } from "@/components/charts/jenis-donut";
import { StatusBadge } from "@/components/status-badge.tsx";
import { AppHeader } from "@/components/app-header";
import { formatDate } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [semesterFilter, setSemesterFilter] = useState<string>("");
  const [kelas, setKelas] = useState<string>("");
  const [kelasList, setKelasList] = useState<string[]>([]);
  const [guru, setGuru] = useState<Guru | null>(null);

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

    api
      .get<Guru>("/api/pengaturan/guru")
      .then((g) => setGuru(g))
      .catch(() => {});
  }, []);

  const fetchDashboard = () => {
    setLoading(true);
    api
      .get<DashboardStats>("/api/dashboard", {
        semester: semesterFilter || undefined,
        kelas: kelas || undefined,
      })
      .then((data) => setStats(data))
      .catch((err) => console.error("Error fetching dashboard:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
  }, [semesterFilter, kelas]);

  const teacherName = guru?.nama || guru?.nama_guru || "Guru Wali";
  const dashboardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!stats || !dashboardRef.current) return;
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      tl.fromTo(
        ".gsap-header-row",
        { opacity: 0, y: -8 },
        { opacity: 1, y: 0, duration: 0.3, clearProps: "all" }
      )
        .fromTo(
          ".gsap-chart-tren",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.35, clearProps: "all" },
          "-=0.15"
        )
        .fromTo(
          ".gsap-stat-card",
          { opacity: 0, y: 12, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, stagger: 0.04, duration: 0.3, clearProps: "all" },
          "-=0.2"
        )
        .fromTo(
          ".gsap-donut-card",
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, stagger: 0.06, duration: 0.35, clearProps: "all" },
          "-=0.15"
        )
        .fromTo(
          ".gsap-summary-table",
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, stagger: 0.06, duration: 0.35, clearProps: "all" },
          "-=0.2"
        );
    },
    { dependencies: [stats], scope: dashboardRef }
  );

  return (
    <div ref={dashboardRef} className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <AppHeader
        kelasSelector={
          <div className="flex items-center gap-2 bg-slate-900 text-white pl-2 pr-3 py-1.5 rounded-2xl shadow-xs border border-slate-800">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center text-white text-[11px] font-black">
              GW
            </div>
            <select
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer pr-1"
            >
              <option value="" className="text-slate-900 bg-white font-medium">
                Semua Kelas
              </option>
              {kelasList.map((k) => (
                <option key={k} value={k} className="text-slate-900 bg-white font-medium">
                  Kelas {k}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <Link
              href="/bimbingan"
              title="Catat Bimbingan Baru"
              className="ml-1 w-5 h-5 rounded-full bg-violet-600 hover:bg-violet-500 flex items-center justify-center text-white transition-colors"
            >
              <Plus className="w-3 h-3" />
            </Link>
          </div>
        }
      />

      {/* Title & Period Tabs Row (Persis video "Project statistics") */}
      <div className="gsap-header-row flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-black tracking-tight text-slate-900">
            Statistik Perkembangan Siswa
          </h1>
          <div className="w-5 h-5 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center">
            <Info className="w-3 h-3" />
          </div>
        </div>

        {/* Period Filter Tabs (Persis "30 days, 90 days, 6 months, 12 months" di video) */}
        <div className="flex items-center bg-white p-1 rounded-full border border-slate-100 shadow-xs">
          <button
            type="button"
            onClick={() => setSemesterFilter("")}
            className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${
              semesterFilter === ""
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Semua Periode
          </button>
          <button
            type="button"
            onClick={() => setSemesterFilter("Ganjil")}
            className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${
              semesterFilter === "Ganjil"
                ? "bg-violet-700 text-white shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Semester Ganjil
          </button>
          <button
            type="button"
            onClick={() => setSemesterFilter("Genap")}
            className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${
              semesterFilter === "Genap"
                ? "bg-violet-700 text-white shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Semester Genap
          </button>
        </div>
      </div>

      {loading && !stats ? (
        <div className="py-20 text-center text-xs font-medium text-slate-400 bg-white rounded-3xl border border-slate-100 shadow-xs">
          Memuat data statistik...
        </div>
      ) : stats ? (
        <>
          {/* Row 1: Line Chart (Left span 7) + 4 Stat Cards in 2x2 grid (Right span 5) */}
          <div className="grid grid-cols-12 gap-5 items-stretch">
            {/* Left 7 Columns: Tren Line Chart */}
            <div className="gsap-chart-tren col-span-7 flex flex-col">
              <TrenLineChart data={stats.tren_bulanan} />
            </div>

            {/* Right 5 Columns: 2x2 Grid of StatCards */}
            <div className="col-span-5 grid grid-cols-2 gap-3.5">
              {/* Featured Gradient Card (Top-Left): Siswa Butuh Bantuan */}
              <div className="gsap-stat-card">
                <StatCard
                  title="Butuh Bantuan"
                  value={stats.butuh_bantuan}
                  subtitle="Siswa Perlu Bantuan"
                  icon={AlertTriangle}
                  variant="gradient"
                  trend={{ value: `${stats.butuh_bantuan} Siswa`, positive: false }}
                />
              </div>

              {/* Card 2: Total Siswa Terdaftar */}
              <div className="gsap-stat-card">
                <StatCard
                  title="Total Siswa"
                  value={stats.total_siswa}
                  subtitle="Siswa Aktif"
                  icon={Users}
                  variant="purple"
                  trend={{ value: "Aktif", positive: true }}
                />
              </div>

              {/* Card 3: Total Sesi Bimbingan */}
              <div className="gsap-stat-card">
                <StatCard
                  title="Total Bimbingan"
                  value={stats.total_bimbingan}
                  subtitle="Sesi Dilaksanakan"
                  icon={MessageSquareHeart}
                  variant="cyan"
                  trend={{ value: "Tercatat", positive: true }}
                />
              </div>

              {/* Card 4: Siswa Belum Dibimbing */}
              <div className="gsap-stat-card">
                <StatCard
                  title="Belum Dibimbing"
                  value={stats.belum_dibimbing}
                  subtitle="Belum Tersentuh"
                  icon={HelpCircle}
                  variant="pink"
                  trend={{ value: `${stats.belum_dibimbing} Anak`, positive: stats.belum_dibimbing === 0 }}
                />
              </div>
            </div>
          </div>

          {/* Row 2: 2 Donut Cards (Left span 6: Jenis, Right span 6: Status) */}
          <div className="grid grid-cols-12 gap-5">
            <div className="gsap-donut-card col-span-6">
              <JenisDonutChart data={stats.jenis_dist} />
            </div>
            <div className="gsap-donut-card col-span-6">
              <StatusBarChart
                data={stats.status_dist}
                belumDibimbing={stats.belum_dibimbing}
              />
            </div>
          </div>

          {/* Row 3: 2 Summary Tables (5 Terakhir & 5 Paling Butuh Perhatian) */}
          <div className="grid grid-cols-2 gap-5">
            {/* 5 Terakhir Dibimbing */}
            <div className="gsap-summary-table bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-50">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight">5 Terakhir Dibimbing</h3>
                  <p className="text-[11px] font-medium text-slate-400 mt-0.5">Sesi bimbingan yang baru dicatat</p>
                </div>
                <Link
                  href="/bimbingan"
                  className="text-[11px] font-bold text-violet-700 hover:text-violet-900 hover:underline inline-flex items-center gap-1"
                >
                  <span>Lihat Semua</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider pb-2">
                      <th className="py-2 px-2">Nama Siswa</th>
                      <th className="py-2 px-2 w-20">Kelas</th>
                      <th className="py-2 px-2 w-24">Tanggal</th>
                      <th className="py-2 px-2 w-28 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {stats.terakhir_dibimbing.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400 text-xs">
                          Belum ada riwayat bimbingan.
                        </td>
                      </tr>
                    ) : (
                      stats.terakhir_dibimbing.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-colors h-10">
                          <td className="py-2 px-2 font-semibold text-slate-900 truncate max-w-[170px]">
                            <Link href={`/siswa/${item.id}`} className="hover:text-violet-700">
                              {item.nama}
                            </Link>
                          </td>
                          <td className="py-2 px-2 text-slate-500 font-medium">{item.kelas}</td>
                          <td className="py-2 px-2 text-slate-400 font-medium text-[11px]">
                            {formatDate(item.tanggal)}
                          </td>
                          <td className="py-2 px-2 text-center">
                            <StatusBadge status={item.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 5 Siswa Paling Butuh Perhatian */}
            <div className="gsap-summary-table bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-50">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight">Siswa Prioritas Intervensi</h3>
                  <p className="text-[11px] font-medium text-slate-400 mt-0.5">Siswa dengan status Butuh Bantuan / Perhatian</p>
                </div>
                <Link
                  href="/siswa"
                  className="text-[11px] font-bold text-violet-700 hover:text-violet-900 hover:underline inline-flex items-center gap-1"
                >
                  <span>Daftar Siswa</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider pb-2">
                      <th className="py-2 px-2">Nama Siswa</th>
                      <th className="py-2 px-2 w-20">Kelas</th>
                      <th className="py-2 px-2 w-24">Terakhir</th>
                      <th className="py-2 px-2 w-28 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {stats.perlu_perhatian.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400 text-xs">
                          Tidak ada siswa dalam kategori perhatian khusus.
                        </td>
                      </tr>
                    ) : (
                      stats.perlu_perhatian.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-colors h-10">
                          <td className="py-2 px-2 font-semibold text-slate-900 truncate max-w-[170px]">
                            <Link href={`/siswa/${item.id}`} className="hover:text-violet-700">
                              {item.nama}
                            </Link>
                          </td>
                          <td className="py-2 px-2 text-slate-500 font-medium">{item.kelas}</td>
                          <td className="py-2 px-2 text-slate-400 font-medium text-[11px]">
                            {formatDate(item.tanggal_terakhir)}
                          </td>
                          <td className="py-2 px-2 text-center">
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
      ) : (
        <div className="py-16 text-center text-xs font-medium text-slate-500 bg-white rounded-3xl border border-slate-100 shadow-xs space-y-3">
          <p>Gagal memuat data statistik dari server.</p>
          <button
            type="button"
            onClick={fetchDashboard}
            className="px-4 py-2 bg-violet-600 text-white font-bold rounded-xl text-xs hover:bg-violet-700 transition-colors cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}
    </div>
  );
}
