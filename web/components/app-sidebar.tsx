"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  MessageSquareHeart,
  BookOpen,
  Library,
  FileText,
  Settings,
  LogOut,
  GraduationCap,
} from "lucide-react";
import { api } from "@/lib/api";
import { gsap, useGSAP } from "@/lib/gsap";

const menuItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/siswa", label: "Data Siswa", icon: Users },
  { href: "/bimbingan", label: "Bimbingan", icon: MessageSquareHeart },
  { href: "/jurnal", label: "Jurnal Wali", icon: BookOpen },
  { href: "/bank-catatan", label: "Bank Catatan", icon: Library },
  { href: "/laporan", label: "Laporan", icon: FileText },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const sidebarRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.fromTo(
      ".sidebar-brand",
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(1.5)", clearProps: "all" }
    )
      .fromTo(
        ".sidebar-nav-item",
        { opacity: 0, x: -12 },
        { opacity: 1, x: 0, stagger: 0.03, duration: 0.25, clearProps: "all" },
        "-=0.15"
      )
      .fromTo(
        ".sidebar-footer",
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.25, clearProps: "all" },
        "-=0.1"
      );
  }, { scope: sidebarRef });

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <aside
      ref={sidebarRef}
      className="w-64 bg-white text-slate-700 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-100 z-30 select-none shadow-[2px_0_12px_rgba(0,0,0,0.02)]"
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 gap-3.5 sidebar-brand">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-extrabold text-slate-900 text-base tracking-tight leading-tight">Guru Wali</h1>
          <p className="text-[11px] font-semibold text-slate-400">SMK N 1 Jogonalan</p>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-nav-item flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-colors relative group cursor-pointer ${
                isActive
                  ? "bg-violet-50 text-violet-700 shadow-xs"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? "text-violet-600" : "text-slate-400"
                }`}
              />
              <span>{item.label}</span>
              {isActive && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-violet-600 rounded-l-full shadow-xs" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-slate-100 sidebar-footer">
        <button
          onClick={handleLogout}
          type="button"
          className="flex w-full items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
