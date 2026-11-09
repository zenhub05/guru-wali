"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";

interface AppHeaderProps {
  breadcrumb?: string;
  kelasSelector?: React.ReactNode;
  action?: React.ReactNode;
}

export function AppHeader({ breadcrumb, kelasSelector, action }: AppHeaderProps) {
  const [sekolah, setSekolah] = useState("SMK Negeri 1 Jogonalan");
  const [guru, setGuru] = useState("Guru Wali");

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

  return (
    <div className="flex items-center justify-between pb-6">
      <div className="flex items-center gap-3">
        {kelasSelector ? (
          kelasSelector
        ) : (
          <div className="flex items-center gap-2 bg-slate-900 text-white px-3.5 py-1.5 rounded-2xl shadow-xs">
            <span className="text-[10px] font-bold tracking-widest bg-violet-600 px-1.5 py-0.5 rounded-md uppercase">
              GW
            </span>
            <span className="text-xs font-semibold text-white">
              {breadcrumb || "Aplikasi"}
            </span>
          </div>
        )}
        <span className="text-xs font-medium text-slate-400 hidden sm:inline">
          {sekolah}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {action}
        <Link
          href="/pengaturan"
          title="Pengaturan Guru Wali"
          className="flex items-center gap-2.5 bg-white pl-1.5 pr-3 py-1.5 rounded-full border border-slate-100 shadow-xs hover:border-slate-200 transition-colors cursor-pointer"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center text-white text-[11px] font-bold shadow-xs">
            {initials}
          </div>
          <span className="text-xs font-semibold text-slate-700">{guru}</span>
          <ChevronDown size={14} className="text-slate-400" />
        </Link>
      </div>
    </div>
  );
}

