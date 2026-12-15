"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Plus, Printer } from "lucide-react";
import { api } from "@/lib/api";
import { laporanHref } from "@/lib/laporan.ts";
import type { Siswa, Bimbingan } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge.tsx";
import { AppHeader } from "@/components/app-header";
import { formatDate } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";

export default function SiswaDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [siswa, setSiswa] = useState<Siswa | null>(null);
  const [bimbinganList, setBimbinganList] = useState<Bimbingan[]>([]);
  const [loading, setLoading] = useState(true);
  const detailRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!siswa || !detailRef.current) return;
      gsap.fromTo(
        ".siswa-hero-card",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", clearProps: "all" }
      );
      if (bimbinganList.length > 0) {
        gsap.fromTo(
          ".bimbingan-detail-row",
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.02,
            duration: 0.3,
            ease: "power2.out",
            clearProps: "all",
          }
        );
      }
    },
    { scope: detailRef, dependencies: [siswa, bimbinganList] }
  );

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      api.get<Siswa>(`/api/siswa/${id}`),
      api.get<Bimbingan[]>(`/api/siswa/${id}/bimbingan`),
    ])
      .then(([s, bList]) => {
        setSiswa(s);
        setBimbinganList(bList);
      })
      .catch((err) => console.error("Error loading detail siswa:", err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <AppHeader breadcrumb="Detail Siswa" />
        <div className="py-24 text-center text-xs font-semibold text-slate-400">
          Memuat data profil siswa...
        </div>
      </div>
    );
  }

  if (!siswa) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <AppHeader breadcrumb="Detail Siswa" />
        <div className="py-16 text-center bg-white rounded-3xl border border-slate-100 p-8 shadow-xs space-y-3">
          <p className="text-xs text-slate-500 font-medium">Siswa tidak ditemukan.</p>
          <Link
            href="/siswa"
            className="inline-flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-2xl text-xs font-bold hover:bg-violet-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Daftar Siswa</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={detailRef} className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <AppHeader breadcrumb={`Siswa: ${siswa.nama}`} />

      {/* Back button pill */}
      <div>
        <Link
          href="/siswa"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-violet-700 bg-white border border-slate-100 px-4 py-2 rounded-2xl shadow-xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Daftar Siswa</span>
        </Link>
      </div>

      {/* Profil Header Hero Card */}
      <div className="siswa-hero-card bg-white rounded-3xl border border-slate-100 p-5 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-3xl flex items-center justify-center text-white font-black text-xl shadow-md">
              {siswa.nama.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-black tracking-tight text-slate-900">{siswa.nama}</h1>
                <StatusBadge status={siswa.status_terakhir} />
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 font-medium mt-1.5">
                <span>NIS: <strong className="font-mono text-slate-700 font-bold">{siswa.nis}</strong></span>
                <span>•</span>
                <span>Kelas: <strong className="text-slate-700 font-bold">{siswa.kelas}</strong></span>
                <span>•</span>
                <span>Total Bimbingan: <strong className="text-slate-700 font-bold">{siswa.jumlah_bimbingan ?? bimbinganList.length} sesi</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={laporanHref({ scope: "siswa", siswaId: siswa.id })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-2xl text-xs font-bold transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Laporan</span>
            </a>
            <Link
              href={`/bimbingan?siswa_id=${siswa.id}`}
              className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Bimbingan</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Riwayat Bimbingan Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black tracking-tight text-slate-900">
              Riwayat Bimbingan
            </h2>
            <p className="text-xs text-slate-400 font-medium">
              Total {bimbinganList.length} sesi pendampingan tercatat
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-4 sm:p-6 shadow-xs overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3 w-12 text-center">No</th>
                <th className="py-3 px-3 w-28">Tanggal</th>
                <th className="py-3 px-3 w-32">Periode</th>
                <th className="py-3 px-3 w-44">Jenis Pendampingan</th>
                <th className="py-3 px-3">Permasalahan</th>
                <th className="py-3 px-3">Tindak Lanjut</th>
                <th className="py-3 px-3 w-32 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {bimbinganList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    Belum ada riwayat bimbingan untuk siswa ini.
                  </td>
                </tr>
              ) : (
                bimbinganList.map((item, idx) => (
                  <tr key={item.id} className="bimbingan-detail-row hover:bg-slate-50/70 transition-colors h-12 text-slate-700">
                    <td className="py-2.5 px-3 text-center text-slate-400 font-medium">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                      {formatDate(item.tanggal)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 font-medium">
                      {item.tahun_ajaran} ({item.semester})
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {item.jenis}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 leading-relaxed max-w-xs break-words">
                      {item.catatan || item.permasalahan}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 leading-relaxed max-w-xs break-words">
                      {item.tindak_lanjut}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
