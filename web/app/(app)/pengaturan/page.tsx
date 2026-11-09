"use client";

import { useState } from "react";
import { Building2, UserCheck, Calendar, FileSpreadsheet } from "lucide-react";
import {
  SekolahForm,
  GuruForm,
  PeriodeAktifForm,
  ImportExcelForm,
} from "@/components/forms/pengaturan-forms";

export default function PengaturanPage() {
  const [activeTab, setActiveTab] = useState<"sekolah" | "guru" | "periode" | "impor">("sekolah");

  const tabs = [
    { id: "sekolah", label: "Profil Sekolah", icon: Building2 },
    { id: "guru", label: "Data Guru Wali", icon: UserCheck },
    { id: "periode", label: "Periode Aktif", icon: Calendar },
    { id: "impor", label: "Impor Data Excel", icon: FileSpreadsheet },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pengaturan Sistem</h1>
        <p className="text-sm text-slate-500 mt-1">
          Konfigurasi identitas sekolah, profil guru wali, semester aktif, dan impor data awal.
        </p>
      </div>

      <div className="grid grid-cols-4 gap-6 items-start">
        {/* Tab Navigation */}
        <div className="col-span-1 bg-white border border-slate-200 rounded-lg p-2 shadow-xs space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-semibold text-left transition-colors ${
                  isActive
                    ? "bg-blue-800 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div className="col-span-3 bg-white border border-slate-200 rounded-lg p-6 shadow-xs">
          {activeTab === "sekolah" && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
                Profil Satuan Pendidikan
              </h2>
              <SekolahForm />
            </div>
          )}

          {activeTab === "guru" && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
                Data Guru Wali Kelas
              </h2>
              <GuruForm />
            </div>
          )}

          {activeTab === "periode" && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
                Tahun Ajaran & Semester Berjalan
              </h2>
              <PeriodeAktifForm />
            </div>
          )}

          {activeTab === "impor" && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
                Impor Data Siswa & Sekolah dari Berkas Excel
              </h2>
              <ImportExcelForm />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

