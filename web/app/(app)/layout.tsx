"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { api } from "@/lib/api";
import { gsap, useGSAP } from "@/lib/gsap";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const pageContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    // Timeout safety fallback: never freeze longer than 800ms
    const fallbackTimer = setTimeout(() => {
      if (active) setReady(true);
    }, 800);

    api
      .get<{ authenticated: boolean }>("/api/auth/me")
      .then((status) => {
        if (!active) return;
        clearTimeout(fallbackTimer);
        if (status && status.authenticated === false) {
          router.replace("/login");
        } else {
          setReady(true);
        }
      })
      .catch(() => {
        if (!active) return;
        clearTimeout(fallbackTimer);
        setReady(true);
      });

    return () => {
      active = false;
      clearTimeout(fallbackTimer);
    };
  }, [router]);

  useGSAP(
    () => {
      if (!ready || !pageContentRef.current) return;
      gsap.fromTo(
        pageContentRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", clearProps: "all" }
      );
    },
    { dependencies: [pathname, ready], scope: pageContentRef }
  );

  if (!ready) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-violet-600 border-t-transparent rounded-full animate-spin" />
          <div className="text-xs font-semibold text-slate-500">Memuat aplikasi...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f4f6fb]">
      <AppSidebar />
      <main className="ml-64 flex-1 p-8 min-w-0">
        <div ref={pageContentRef} className="max-w-7xl mx-auto will-change-[opacity,transform]">
          {children}
        </div>
      </main>
    </div>
  );
}
