"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Plus, Calendar, Clock, User, Award, BookOpen } from "lucide-react";
import { api } from "@/lib/api";
import type { Siswa, Bimbingan } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge.tsx";
import { formatDate } from "@/lib/format";

export default function SiswaDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [siswa, setSiswa] = useState<Siswa | null>(null);
  const [bimbinganList, setBimbinganList] = useState<Bimbingan[]>([]);
  const [loading, setLoading] = useState(true);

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
      <div className="py-12 text-center text-sm text-slate-500">
        Memuat data siswa...
      </div>
    );
  }

  if (!siswa) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-slate-600 mb-4">Siswa tidak ditemukan.</p>
        <Link
          href="/siswa"
          className="text-xs font-semibold text-blue-800 hover:underline"
        >
          Kembali ke Daftar Siswa
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/siswa"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Siswa</span>
        </Link>
      </div>

      {/* Profil Header Card */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold text-lg">
              {siswa.nama.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-slate-900">{siswa.nama}</h1>
                <StatusBadge status={siswa.status_terakhir} />
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                <span>NIS: <strong className="font-mono text-slate-700">{siswa.nis}</strong></span>
                <span>•</span>
                <span>Kelas: <strong className="text-slate-700">{siswa.kelas}</strong></span>
                <span>•</span>
                <span>Jenis Kelamin: <strong className="text-slate-700">{siswa.jenis_kelamin || "-"}</strong></span>
              </div>
            </div>
          </div>

          <Link
            href={`/bimbingan?siswa_id=${siswa.id}`}
            className="inline-flex items-center gap-2 bg-blue-800 text-white px-3.5 py-2 rounded-md text-xs font-semibold hover:bg-blue-900 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Bimbingan</span>
          </Link>
        </div>
      </div>

      {/* Riwayat Bimbingan Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Riwayat Bimbingan ({bimbinganList.length})
          </h2>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-4 w-12 text-center">No</th>
                <th className="py-2.5 px-4 w-32">Tanggal</th>
                <th className="py-2.5 px-4 w-32">Periode</th>
                <th className="py-2.5 px-4 w-44">Jenis Pendampingan</th>
                <th className="py-2.5 px-4">Permasalahan</th>
                <th className="py-2.5 px-4">Tindak Lanjut</th>
                <th className="py-2.5 px-4 w-32 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bimbinganList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Belum ada riwayat bimbingan untuk siswa ini.
                  </td>
                </tr>
              ) : (
                bimbinganList.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors text-slate-700">
                    <td className="py-2.5 px-4 text-center text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">
                      {formatDate(item.tanggal)}
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">
                      {item.tahun_ajaran} ({item.semester})
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-800">
                      {item.jenis}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 leading-relaxed max-w-xs break-words">
                      {item.catatan || item.permasalahan}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 leading-relaxed max-w-xs break-words">
                      {item.tindak_lanjut}
                    </td>
                    <td className="py-2.5 px-4 text-center">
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
