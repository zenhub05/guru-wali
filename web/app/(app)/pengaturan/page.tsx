"use client";

import { useState, useRef } from "react";
import { Building2, UserCheck, Calendar, FileSpreadsheet } from "lucide-react";
import {
  SekolahForm,
  GuruForm,
  PeriodeAktifForm,
  ImportExcelForm,
} from "@/components/forms/pengaturan-forms";
import { AppHeader } from "@/components/app-header";
import { gsap, useGSAP } from "@/lib/gsap";

export default function PengaturanPage() {
  const [activeTab, setActiveTab] = useState<"sekolah" | "guru" | "periode" | "impor">("sekolah");
  const panelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!panelRef.current) return;
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, x: 10 },
        { opacity: 1, x: 0, duration: 0.35, ease: "power2.out", clearProps: "all" }
      );
    },
    { dependencies: [activeTab], scope: panelRef }
  );

  const tabs = [
    { id: "sekolah", label: "Profil Sekolah", icon: Building2 },
    { id: "guru", label: "Data Guru Wali", icon: UserCheck },
    { id: "periode", label: "Periode Aktif", icon: Calendar },
    { id: "impor", label: "Impor Data Excel", icon: FileSpreadsheet },
  ] as const;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <AppHeader breadcrumb="Pengaturan Sistem" />

      {/* Header */}
      <div>
        <h1 className="text-xl font-black tracking-tight text-slate-900">Pengaturan Sistem</h1>
        <p className="text-xs text-slate-400 font-medium mt-0.5">
          Konfigurasi identitas satuan pendidikan, profil guru wali, semester berjalan, dan impor data awal.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Tab Navigation */}
        <div className="lg:col-span-1 bg-white border border-slate-100 rounded-3xl p-3 shadow-xs grid grid-cols-2 lg:grid-cols-1 gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-violet-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div ref={panelRef} className="lg:col-span-3 bg-white border border-slate-100 rounded-3xl p-5 sm:p-8 shadow-xs">
          {activeTab === "sekolah" && (
            <div className="space-y-5">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-black text-slate-900 tracking-tight">
                  Profil Satuan Pendidikan
                </h2>
                <p className="text-xs text-slate-400 font-medium">Informasi resmi sekolah untuk lembar kop laporan.</p>
              </div>
              <SekolahForm />
            </div>
          )}

          {activeTab === "guru" && (
            <div className="space-y-5">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-black text-slate-900 tracking-tight">
                  Data Guru Wali Kelas
                </h2>
                <p className="text-xs text-slate-400 font-medium">Identitas guru pembimbing yang bertanda tangan pada laporan.</p>
              </div>
              <GuruForm />
            </div>
          )}

          {activeTab === "periode" && (
            <div className="space-y-5">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-black text-slate-900 tracking-tight">
                  Tahun Ajaran & Semester Berjalan
                </h2>
                <p className="text-xs text-slate-400 font-medium">Periode aktif default yang otomatis digunakan pada setiap pencatatan.</p>
              </div>
              <PeriodeAktifForm />
            </div>
          )}

          {activeTab === "impor" && (
            <div className="space-y-5">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-black text-slate-900 tracking-tight">
                  Impor Data Siswa & Sekolah dari Berkas Excel
                </h2>
                <p className="text-xs text-slate-400 font-medium">Sinkronisasi data master dari spreadsheet Salinan Apk GURU WALI JOGSA.</p>
              </div>
              <ImportExcelForm />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
