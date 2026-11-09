"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { api } from "@/lib/api";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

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
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
