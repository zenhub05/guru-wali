"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Plus,
  MessageSquareHeart,
  BookOpen,
  Library,
  FileText,
  Pin,
} from "lucide-react";
import { api } from "@/lib/api";
import type { DashboardStats, Siswa, PaginatedList } from "@/lib/types";
import { StatusBarChart } from "@/components/charts/status-bar";
import { TrenLineChart } from "@/components/charts/tren-line.tsx";
import { JenisDonutChart } from "@/components/charts/jenis-donut";
import { StatusBadge } from "@/components/status-badge.tsx";
import { PeriodeFilter } from "@/components/periode-filter";
import { AppHeader } from "@/components/app-header";
import { formatShortDate } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [tahunAjaran, setTahunAjaran] = useState<string | undefined>(undefined);
  const [semesterFilter, setSemesterFilter] = useState<string | undefined>(undefined);
  const [kelas, setKelas] = useState<string>("");
  const [kelasList, setKelasList] = useState<string[]>([]);
  const dashboardRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    api
      .get<PaginatedList<Siswa>>("/api/siswa", { page_size: 500 })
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
        tahun_ajaran: tahunAjaran || undefined,
        semester: semesterFilter || undefined,
        kelas: kelas || undefined,
      })
      .then((data) => setStats(data))
      .catch((err) => console.error("Error fetching dashboard:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
  }, [tahunAjaran, semesterFilter, kelas]);

  useGSAP(
    () => {
      if (!stats || !dashboardRef.current || hasAnimated.current) return;
      hasAnimated.current = true;
      const tl = gsap.timeline({ defaults: { ease: "expo.out", force3D: true } });
      tl.fromTo(
        ".gsap-hero",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.48, clearProps: "transform,opacity" }
      )
        .fromTo(
          ".gsap-kpi",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, stagger: 0.06, duration: 0.42, clearProps: "transform,opacity" },
          "-=0.3"
        )
        .fromTo(
          ".gsap-bottom",
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, stagger: 0.08, duration: 0.44, clearProps: "transform,opacity" },
          "-=0.28"
        )
        .fromTo(
          ".gsap-rail",
          { opacity: 0, x: 12 },
          { opacity: 1, x: 0, stagger: 0.05, duration: 0.4, clearProps: "transform,opacity" },
          "-=0.34"
        );
    },
    { dependencies: [stats], scope: dashboardRef }
  );

  const sudahDibimbing = stats ? Math.max(0, stats.total_siswa - stats.belum_dibimbing) : 0;

  return (
    <div ref={dashboardRef} className="max-w-[1440px] mx-auto">
      <AppHeader
        kelasSelector={
          <div className="flex items-center gap-1.5 bg-[#052c3b]/80 text-white px-3 py-1.5 rounded-xl border border-cyan-200/20">
            <select
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              aria-label="Filter Kelas Dashboard"
              className="bg-transparent! border-none! text-xs font-bold text-cyan-50 focus:outline-none cursor-pointer pr-1"
            >
              <option value="">Semua Kelas</option>
              {kelasList.map((k) => (
                <option key={k} value={k}>
                  Kelas {k}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-cyan-200/70 pointer-events-none" />
            <Link
              href="/bimbingan"
              title="Catat Bimbingan Baru"
              className="ml-1 w-5 h-5 rounded-lg dash-mint-active flex items-center justify-center"
            >
              <Plus className="w-3 h-3" />
            </Link>
          </div>
        }
      />

      {loading && !stats ? (
        <div className="py-20 text-center text-xs font-medium text-cyan-200/70 dash-card rounded-2xl">
          Memuat data statistik...
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* CENTER MAIN COLUMN */}
          <div className="xl:col-span-9 space-y-5 min-w-0">
            {/* Statistic Heading + Period Filter */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-base font-extrabold tracking-tight text-white">Statistik</h1>
              <PeriodeFilter
                onChange={({ tahun_ajaran, semester }) => {
                  setTahunAjaran(tahun_ajaran);
                  setSemesterFilter(semester);
                }}
              />
            </div>

            {/* Hero Area Chart */}
            <div className="gsap-hero">
              <TrenLineChart data={stats.tren_bulanan} />
            </div>

            {/* 3 KPI Glass Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* KPI 1: Butuh Bantuan */}
              <div className="gsap-kpi dash-card rounded-2xl p-4 flex flex-col justify-between min-h-[112px]">
                <div className="text-xs font-bold text-cyan-50">Butuh Bantuan</div>
                <div className="text-3xl font-light tracking-tight text-[#67f3d5] font-mono my-1">
                  {stats.butuh_bantuan}
                </div>
                <div className="text-[11px] text-cyan-200/60">
                  {stats.butuh_bantuan > 0 ? "Siswa perlu intervensi" : "Semua siswa terpantau"}
                </div>
              </div>

              {/* KPI 2: 3-Metric Split Card (Ringkasan Siswa) */}
              <div className="gsap-kpi dash-card rounded-2xl p-4 flex flex-col justify-between min-h-[112px]">
                <div className="text-xs font-bold text-cyan-50">Ringkasan Siswa</div>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  <div>
                    <div className="text-2xl font-light text-white font-mono leading-tight">
                      {stats.total_siswa}
                    </div>
                    <div className="text-[10px] text-cyan-200/60 mt-1">Total</div>
                  </div>
                  <div>
                    <div className="text-2xl font-light text-[#67f3d5] font-mono leading-tight">
                      {sudahDibimbing}
                    </div>
                    <div className="text-[10px] text-cyan-200/60 mt-1">Dibimbing</div>
                  </div>
                  <div>
                    <div className="text-2xl font-light text-amber-300 font-mono leading-tight">
                      {stats.belum_dibimbing}
                    </div>
                    <div className="text-[10px] text-cyan-200/60 mt-1">Belum</div>
                  </div>
                </div>
              </div>

              {/* KPI 3: Total Bimbingan */}
              <div className="gsap-kpi dash-card rounded-2xl p-4 flex flex-col justify-between min-h-[112px]">
                <div className="text-xs font-bold text-cyan-50">Total Bimbingan</div>
                <div className="text-3xl font-light tracking-tight text-[#67f3d5] font-mono my-1">
                  {stats.total_bimbingan}
                </div>
                <div className="text-[11px] text-cyan-200/60">Sesi tercatat periode ini</div>
              </div>
            </div>

            {/* Management Section Header */}
            <div className="flex items-center justify-between pt-1">
              <h2 className="text-base font-extrabold tracking-tight text-white">Manajemen</h2>
              <Link
                href="/bimbingan"
                className="text-xs font-semibold text-cyan-200/75 hover:text-[#67f3d5] transition-colors"
              >
                Lihat semua
              </Link>
            </div>

            {/* Bottom 2-Card Row: Neon Donut + Announcement-style Recent Bimbingan */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="gsap-bottom lg:col-span-5">
                <StatusBarChart
                  data={stats.siswa_status_dist}
                  belumDibimbing={stats.belum_dibimbing}
                />
              </div>

              <div className="gsap-bottom lg:col-span-7 dash-card rounded-2xl overflow-hidden flex flex-col">
                {/* Dark Banner Header (matches dash.jpg Announcement dark banner + 4 icons) */}
                <div className="bg-[#041d28]/90 px-5 py-4 border-b border-cyan-200/15">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-white">5 Terakhir Dibimbing</span>
                    <span className="text-[10px] font-mono text-[#67f3d5]">Riwayat Terbaru</span>
                  </div>
                  <div className="flex items-center gap-5 text-cyan-100/80">
                    <Link href="/bimbingan" title="Bimbingan" className="hover:text-[#67f3d5]">
                      <MessageSquareHeart className="w-4 h-4" />
                    </Link>
                    <Link href="/jurnal" title="Jurnal Wali" className="hover:text-[#67f3d5]">
                      <BookOpen className="w-4 h-4" />
                    </Link>
                    <Link href="/bank-catatan" title="Bank Catatan" className="hover:text-[#67f3d5]">
                      <Library className="w-4 h-4" />
                    </Link>
                    <Link href="/laporan" title="Laporan" className="hover:text-[#67f3d5]">
                      <FileText className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* Recent Sessions List */}
                <div className="flex-1 px-5 py-3 divide-y divide-cyan-200/15">
                  {stats.terakhir_dibimbing.length === 0 ? (
                    <div className="py-10 text-center text-xs text-cyan-200/60">
                      Belum ada riwayat bimbingan pada periode ini.
                    </div>
                  ) : (
                    stats.terakhir_dibimbing.map((item) => (
                      <div
                        key={item.bimbingan_id}
                        className="py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-cyan-300/5 rounded-lg px-1.5 transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/siswa/${item.id}`}
                            className="font-semibold text-white hover:text-[#67f3d5] truncate block"
                          >
                            {item.nama}
                          </Link>
                          <span className="text-[10px] text-cyan-200/60">
                            {item.kelas} • {formatShortDate(item.tanggal)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <StatusBadge status={item.status} />
                          <Pin className="w-3 h-3 text-cyan-200/45" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT RAIL */}
          <aside className="xl:col-span-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-5 xl:border-l xl:border-cyan-200/15 xl:pl-5">
            <div className="gsap-rail space-y-3">
              <h2 className="text-sm font-extrabold tracking-tight text-white">Jenis Pendampingan</h2>
              <JenisDonutChart data={stats.jenis_dist} />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold tracking-tight text-white">Prioritas Intervensi</h2>
                <Link href="/siswa" className="text-[11px] font-semibold text-[#67f3d5] hover:underline">
                  Semua
                </Link>
              </div>

              <div className="space-y-2.5">
                {stats.perlu_perhatian.length === 0 ? (
                  <div className="dash-card-teal rounded-2xl p-4 text-center text-[11px] text-cyan-200/70">
                    Tidak ada siswa dalam prioritas khusus.
                  </div>
                ) : (
                  stats.perlu_perhatian.map((item) => {
                    const isCritical = item.status_terakhir === "Butuh Bantuan";
                    return (
                      <Link
                        key={item.id}
                        href={`/siswa/${item.id}`}
                        data-motion="card"
                        className="gsap-rail dash-employee-pill rounded-xl px-3.5 py-2.5 flex items-center gap-3 hover:brightness-110 transition-colors"
                      >
                        <div className="relative w-9 h-9 rounded-full bg-[#042430]/80 text-[#67f3d5] font-black text-xs flex items-center justify-center shrink-0 border border-cyan-200/30">
                          {item.nama.charAt(0).toUpperCase()}
                          <span
                            className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#1289a3] ${
                              isCritical ? "bg-rose-500" : "bg-amber-300"
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">{item.nama}</div>
                          <div className="text-[10px] text-cyan-50/80 truncate">
                            {item.kelas} • {formatShortDate(item.tanggal_terakhir)}
                          </div>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div className="py-16 text-center text-xs font-medium text-cyan-100 dash-card rounded-2xl space-y-3">
          <p>Gagal memuat data statistik dari server.</p>
          <button
            type="button"
            onClick={fetchDashboard}
            className="px-4 py-2 dash-mint-active font-bold rounded-xl text-xs cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}
    </div>
  );
}
