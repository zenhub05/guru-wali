"use client";

import React from "react";

interface JenisDonutProps {
  data: Record<string, number>;
}

export function JenisDonutChart({ data }: JenisDonutProps) {
  const categories = [
    { label: "Akademik", fullLabel: "Pendampingan Akademik", count: data["Pendampingan Akademik"] || 0, color: "#06b6d4", dotBg: "bg-cyan-400" },
    { label: "Kompetensi", fullLabel: "Pengembangan Kompetensi", count: data["Pengembangan Kompetensi"] || 0, color: "#3b82f6", dotBg: "bg-blue-500" },
    { label: "Keterampilan", fullLabel: "Pengembangan Keterampilan", count: data["Pengembangan Keterampilan"] || 0, color: "#8b5cf6", dotBg: "bg-violet-500" },
    { label: "Karakter", fullLabel: "Pembentukan Karakter", count: data["Pembentukan Karakter"] || 0, color: "#d946ef", dotBg: "bg-fuchsia-500" },
  ];

  const total = categories.reduce((acc, c) => acc + c.count, 0);

  // Find dominant category
  const dominant = categories.reduce((prev, curr) => (curr.count > prev.count ? curr : prev), categories[0]);
  const dominantPct = total > 0 ? Math.round((dominant.count / total) * 100) : 0;

  // SVG Donut calculation
  const size = 150;
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let currentAngle = 0;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">Jenis Pendampingan</h3>
          <p className="text-[11px] font-medium text-slate-400 mt-0.5">Sebaran fokus layanan bimbingan siswa</p>
        </div>
        <span className="text-xs font-semibold text-slate-400 font-mono">{total} Total</span>
      </div>

      <div className="grid grid-cols-2 items-center gap-4">
        {/* Left: Legend list (persis gaya Traffic Sources di video) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
            <span>Kategori</span>
            <span>Sesi</span>
          </div>
          {categories.map((cat, idx) => (
            <div key={cat.label} className="flex items-center justify-between text-xs py-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] font-bold text-slate-300 w-3">{idx + 1}</span>
                <span className={`w-2 h-2 rounded-full shrink-0 ${cat.dotBg}`} />
                <span className="text-slate-700 font-medium truncate text-[11px]" title={cat.fullLabel}>
                  {cat.label}
                </span>
              </div>
              <span className="font-bold text-slate-900 font-mono text-[11px] ml-2">{cat.count}</span>
            </div>
          ))}
        </div>

        {/* Right: Modern segmented Donut Ring dengan angka persentase di tengah */}
        <div className="relative flex items-center justify-center shrink-0">
          <svg width={size} height={size} className="transform -rotate-90">
            {total === 0 ? (
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth={strokeWidth}
              />
            ) : (
              categories.map((cat) => {
                const strokeDasharray = `${(cat.count / total) * circumference} ${circumference}`;
                const strokeDashoffset = -currentAngle;
                currentAngle += (cat.count / total) * circumference;

                if (cat.count === 0) return null;

                return (
                  <circle
                    key={cat.label}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={cat.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500"
                  />
                );
              })
            )}
          </svg>

          {/* Center text in donut hole */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-2xl font-black tracking-tight text-slate-900 leading-none">
              {dominantPct}%
            </span>
            <span className="text-[10px] font-medium text-slate-400 truncate max-w-[70px] mt-1">
              {total > 0 ? dominant.label : "Kosong"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
