"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Users,
  MessageSquareHeart,
  BookOpen,
  Library,
  FileText,
  Settings,
  LogOut,
  PlusSquare,
  ClipboardList,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { api } from "@/lib/api";
import type { Guru } from "@/lib/types";
import { useSidebar } from "@/components/sidebar-context";
import { gsap, useGSAP } from "@/lib/gsap";

const primaryItems = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/siswa", label: "Data Siswa", icon: Users },
  { href: "/bimbingan", label: "Bimbingan", icon: MessageSquareHeart },
  { href: "/jurnal", label: "Jurnal Wali", icon: BookOpen },
  { href: "/bank-catatan", label: "Bank Catatan", icon: Library },
  { href: "/laporan", label: "Laporan", icon: FileText },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { open, toggle, close } = useSidebar();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  const navAreaRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const hasMeasuredPill = useRef(false);
  const [guru, setGuru] = useState<Guru | null>(null);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    api
      .get<Guru>("/api/pengaturan/guru")
      .then((g) => setGuru(g))
      .catch(() => {});
  }, []);

  const isMini = isDesktop && !open;

  const activeHref =
    pathname === "/pengaturan"
      ? "/pengaturan"
      : primaryItems.find((item) =>
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`)
        )?.href || "/";

  // Smooth GSAP sidebar transition: 240px <-> 76px mini icon rail on desktop, slide drawer on mobile/tablet
  useGSAP(
    () => {
      const aside = asideRef.current;
      if (!aside) return;

      if (isDesktop) {
        gsap.to(aside, {
          width: open ? 240 : 76,
          x: 0,
          opacity: 1,
          duration: 0.38,
          ease: "expo.out",
          overwrite: "auto",
          onComplete: () => {
            gsap.set(aside, { clearProps: "transform" });
          },
        });
      } else {
        gsap.set(aside, { width: 256, opacity: 1 });
        gsap.to(aside, {
          x: open ? 0 : -272,
          duration: 0.36,
          ease: "expo.out",
          overwrite: "auto",
          onComplete: () => {
            if (open) gsap.set(aside, { clearProps: "transform" });
          },
        });
      }
    },
    { dependencies: [open, isDesktop], scope: wrapperRef }
  );

  // Smooth GSAP sliding mint-aqua pill across full & mini icon modes
  useGSAP(
    () => {
      const pill = pillRef.current;
      const container = navAreaRef.current;
      const activeEl = itemRefs.current[activeHref];
      if (!pill || !container || !activeEl) return;

      const cRect = container.getBoundingClientRect();
      const aRect = activeEl.getBoundingClientRect();
      const targetY = aRect.top - cRect.top + container.scrollTop;
      const targetH = aRect.height;

      if (!hasMeasuredPill.current) {
        gsap.set(pill, { y: targetY, height: targetH, opacity: 1 });
        hasMeasuredPill.current = true;
      } else {
        gsap.to(pill, {
          y: targetY,
          height: targetH,
          opacity: 1,
          duration: 0.42,
          ease: "expo.out",
          overwrite: "auto",
        });
      }

      const activeIcon = activeEl.querySelector(".nav-icon");
      if (activeIcon) {
        gsap.fromTo(
          activeIcon,
          { scale: 0.78, rotate: -8 },
          {
            scale: 1,
            rotate: 0,
            duration: 0.36,
            ease: "back.out(2.2)",
            overwrite: "auto",
            clearProps: "transform",
          }
        );
      }
    },
    { dependencies: [activeHref, open, isDesktop], scope: navAreaRef }
  );

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const teacherName = guru?.nama?.trim() || "Guru Wali";
  const teacherRole = guru?.jabatan?.trim() || "SMK N 1 Jogonalan";
  const initials =
    teacherName
      .split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "GW";

  return (
    <div ref={wrapperRef} className="contents">
      {/* Mobile/Tablet Backdrop */}
      {!isDesktop && open && (
        <div
          onClick={close}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-slate-950/70 transition-opacity"
        />
      )}

      <aside
        ref={asideRef}
        aria-hidden={!isDesktop && !open}
        className={`${
          isDesktop
            ? "relative shrink-0 overflow-hidden"
            : "fixed inset-y-0 left-0 z-50 w-64 shadow-2xl"
        } flex flex-col justify-between border-r border-cyan-200/15 bg-[#063242] select-none`}
      >
        <div className="flex-1 flex flex-col min-h-0 w-full">
          {/* Brand Header + Hide/Open Toggle */}
          <div
            className={`h-[68px] flex items-center border-b border-cyan-200/15 shrink-0 ${
              isMini ? "justify-center px-2" : "justify-between px-5"
            }`}
          >
            {!isMini && (
              <Link href="/" className="text-lg font-extrabold tracking-tight text-white whitespace-nowrap">
                guruwali<span className="text-[#67f3d5]">.id</span>
              </Link>
            )}
            <button
              type="button"
              onClick={toggle}
              title={isMini ? "Buka Sidebar" : "Sembunyikan Sidebar"}
              aria-label={isMini ? "Buka Sidebar" : "Sembunyikan Sidebar"}
              className="p-2 rounded-xl text-cyan-200/80 hover:text-[#67f3d5] hover:bg-cyan-300/10 transition-colors cursor-pointer"
            >
              {isMini ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>

          {/* Nav Area with Sliding Mint-Aqua Indicator */}
          <div ref={navAreaRef} className="relative flex-1 overflow-y-auto overflow-x-hidden">
            <div
              ref={pillRef}
              aria-hidden="true"
              className={`dash-mint-active pointer-events-none absolute top-0 rounded-xl opacity-0 z-0 ${
                isMini ? "left-3 right-3" : "left-4 right-4"
              }`}
            />

            <nav className={`relative z-10 py-5 space-y-1.5 ${isMini ? "px-3" : "px-4"}`}>
              {primaryItems.map((item) => {
                const isActive = activeHref === item.href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    ref={(el) => {
                      itemRefs.current[item.href] = el;
                    }}
                    href={item.href}
                    title={item.label}
                    aria-label={item.label}
                    data-motion="btn"
                    className={`flex items-center rounded-xl text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                      isMini ? "justify-center py-2.5 px-0" : "gap-3.5 px-4 py-2.5"
                    } ${
                      isActive
                        ? "text-[#052e3a] font-bold"
                        : "text-cyan-100/85 hover:bg-cyan-300/10 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`nav-icon w-4 h-4 shrink-0 ${
                        isActive ? "text-[#052e3a]" : "text-cyan-200/85"
                      }`}
                    />
                    {!isMini && <span className="whitespace-nowrap">{item.label}</span>}
                  </Link>
                );
              })}
            </nav>

            <div
              className={`relative z-10 pt-5 pb-4 space-y-1.5 border-t border-cyan-200/10 ${
                isMini ? "px-3 mx-1" : "px-4 mx-2"
              }`}
            >
              <Link
                ref={(el) => {
                  itemRefs.current["/pengaturan"] = el;
                }}
                href="/pengaturan"
                title="Pengaturan"
                aria-label="Pengaturan"
                data-motion="btn"
                className={`flex items-center rounded-xl text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                  isMini ? "justify-center py-2.5 px-0" : "gap-3.5 px-4 py-2.5"
                } ${
                  activeHref === "/pengaturan"
                    ? "text-[#052e3a] font-bold"
                    : "text-cyan-100/85 hover:bg-cyan-300/10 hover:text-white"
                }`}
              >
                <Settings
                  className={`nav-icon w-4 h-4 shrink-0 ${
                    activeHref === "/pengaturan" ? "text-[#052e3a]" : "text-cyan-200/85"
                  }`}
                />
                {!isMini && <span className="whitespace-nowrap">Pengaturan</span>}
              </Link>
              <button
                onClick={handleLogout}
                type="button"
                title="Keluar"
                aria-label="Keluar"
                className={`flex w-full items-center rounded-xl text-xs font-semibold text-cyan-100/80 hover:bg-rose-500/20 hover:text-rose-200 transition-colors cursor-pointer ${
                  isMini ? "justify-center py-2.5 px-0" : "gap-3.5 px-4 py-2.5"
                }`}
              >
                <LogOut className="w-4 h-4 shrink-0" />
                {!isMini && <span className="whitespace-nowrap">Keluar</span>}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Profile Dock */}
        <div
          className={`py-3.5 bg-[#042430] border-t border-cyan-200/15 flex items-center shrink-0 ${
            isMini ? "justify-center px-2" : "justify-between gap-2 px-4"
          }`}
        >
          <Link
            href="/pengaturan"
            title={`${teacherName} — ${teacherRole}`}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#22d3ee] to-[#67f3d5] text-[#042834] font-black text-xs flex items-center justify-center shrink-0 shadow-md">
              {initials}
            </div>
            {!isMini && (
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{teacherName}</div>
                <div className="text-[10px] text-cyan-200/70 truncate">{teacherRole}</div>
              </div>
            )}
          </Link>
          {!isMini && (
            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href="/bimbingan"
                data-motion="btn"
                title="Catat Bimbingan"
                className="p-1.5 rounded-lg text-cyan-100/80 hover:text-[#67f3d5] hover:bg-cyan-300/10 transition-colors"
              >
                <PlusSquare className="w-4 h-4" />
              </Link>
              <Link
                href="/laporan"
                data-motion="btn"
                title="Cetak Laporan"
                className="p-1.5 rounded-lg text-cyan-100/80 hover:text-[#67f3d5] hover:bg-cyan-300/10 transition-colors"
              >
                <ClipboardList className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
