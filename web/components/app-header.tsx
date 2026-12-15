"use client";

import { useEffect, useState } from "react";
import { Search, Bell, MessageSquareHeart, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useSidebar } from "@/components/sidebar-context";

interface AppHeaderProps {
  breadcrumb?: string;
  kelasSelector?: React.ReactNode;
  action?: React.ReactNode;
}

export function AppHeader({ breadcrumb, kelasSelector, action }: AppHeaderProps) {
  const router = useRouter();
  const { toggle } = useSidebar();
  const [sekolah, setSekolah] = useState("SMK Negeri 1 Jogonalan");
  const [guru, setGuru] = useState("Guru Wali");
  const [query, setQuery] = useState("");

  useEffect(() => {
    api
      .get<{ nama_sekolah?: string }>("/api/pengaturan/sekolah")
      .then((res) => {
        if (res?.nama_sekolah && res.nama_sekolah.trim()) {
          setSekolah(res.nama_sekolah.trim());
        }
      })
      .catch(() => {});

    api
      .get<{ nama?: string }>("/api/pengaturan/guru")
      .then((res) => {
        if (res?.nama && res.nama.trim()) {
          setGuru(res.nama.trim());
        }
      })
      .catch(() => {});
  }, []);

  const initials =
    guru
      .split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "GW";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/siswa?q=${encodeURIComponent(trimmed)}` : "/siswa");
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-cyan-200/15">
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[200px]">
        <button
          type="button"
          onClick={toggle}
          title="Buka Sidebar"
          aria-label="Buka Sidebar"
          className="lg:hidden p-2 rounded-xl border border-cyan-200/20 bg-[#052c3b]/70 text-cyan-100 hover:text-[#67f3d5] hover:border-[#67f3d5]/50 transition-colors shrink-0 cursor-pointer"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>

        <form onSubmit={handleSearch} className="relative flex-1 max-w-md min-w-[140px]">
          <Search className="w-4 h-4 text-cyan-200/70 absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={breadcrumb ? `Cari siswa... (${breadcrumb})` : "Cari siswa atau NIS..."}
            className="w-full rounded-xl border border-cyan-200/20 bg-[#052c3b]/70 pl-10 pr-4 py-2 text-xs text-cyan-50 placeholder-cyan-200/50 focus:border-[#67f3d5] focus:outline-none focus:ring-2 focus:ring-[#67f3d5]/20 transition-all"
          />
        </form>
        {kelasSelector}
        <span className="text-[11px] font-medium text-cyan-200/60 hidden 2xl:inline truncate">
          {sekolah}
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {action}
        <Link
          href="/bimbingan"
          data-motion="btn"
          title="Layanan Bimbingan"
          className="relative p-2 rounded-xl text-cyan-100/80 hover:text-[#67f3d5] hover:bg-cyan-300/10 transition-colors"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-400" />
        </Link>
        <Link
          href="/jurnal"
          data-motion="btn"
          title="Jurnal Guru Wali"
          className="relative p-2 rounded-xl text-cyan-100/80 hover:text-[#67f3d5] hover:bg-cyan-300/10 transition-colors"
        >
          <MessageSquareHeart className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-300" />
        </Link>
        <Link
          href="/pengaturan"
          data-motion="btn"
          title={`${guru} — Pengaturan`}
          className="relative flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-cyan-200/20 bg-[#052c3b]/70 hover:border-[#67f3d5]/60 transition-colors"
        >
          <div className="relative w-7 h-7 rounded-full bg-gradient-to-tr from-[#22d3ee] to-[#67f3d5] flex items-center justify-center text-[#042834] text-[11px] font-black">
            {initials}
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#052c3b]" />
          </div>
          <span className="text-xs font-semibold text-cyan-50 max-w-[110px] truncate hidden sm:inline">{guru}</span>
        </Link>
      </div>
    </div>
  );
}
