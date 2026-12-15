"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { ThreeBackdrop } from "@/components/three-backdrop";
import { SidebarContext } from "@/components/sidebar-context";
import { api } from "@/lib/api";
import { gsap, useGSAP, useButtonMotion } from "@/lib/gsap";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const shellRef = useRef<HTMLDivElement>(null);
  const pageContentRef = useRef<HTMLDivElement>(null);

  // Responsive default: open on desktop (>=1024px), hidden drawer on smaller viewports
  useEffect(() => {
    const syncViewport = () => {
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    };
    syncViewport();
  }, []);

  // Auto-close overlay drawer on navigation for small screens
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, [pathname]);

  useEffect(() => {
    let active = true;

    api
      .get<{ authenticated: boolean }>("/api/auth/me")
      .then((status) => {
        if (!active) return;
        if (status && status.authenticated === false) {
          router.replace("/login");
        } else {
          setReady(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setReady(true);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const toggleSidebar = useCallback(() => setSidebarOpen((prev) => !prev), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  useButtonMotion(shellRef);

  useGSAP(
    () => {
      if (!ready || !pageContentRef.current) return;
      gsap.fromTo(
        pageContentRef.current,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: "expo.out",
          force3D: true,
          clearProps: "transform,opacity",
        }
      );
    },
    { dependencies: [pathname, ready], scope: pageContentRef }
  );

  if (!ready) {
    return (
      <div className="relative flex h-screen w-full items-center justify-center">
        <ThreeBackdrop />
        <div className="relative z-10 flex flex-col items-center gap-3 dash-card px-8 py-6 rounded-3xl">
          <div className="w-8 h-8 border-3 border-[#67f3d5] border-t-transparent rounded-full animate-spin" />
          <div className="text-xs font-semibold text-cyan-100">Memuat aplikasi...</div>
        </div>
      </div>
    );
  }

  return (
    <SidebarContext.Provider value={{ open: sidebarOpen, toggle: toggleSidebar, close: closeSidebar }}>
      <div ref={shellRef} className="relative min-h-screen p-2 sm:p-3 lg:p-4">
        <ThreeBackdrop />
        <div className="relative z-10 dash-glass-shell rounded-2xl lg:rounded-[26px] min-h-[calc(100vh-1rem)] sm:min-h-[calc(100vh-1.5rem)] lg:min-h-[calc(100vh-2rem)] flex overflow-x-clip">
          <AppSidebar />
          <main className="flex-1 min-w-0 flex flex-col">
            <div ref={pageContentRef} className="dash-content flex-1 p-4 sm:p-5 lg:p-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarContext.Provider>
  );
}
