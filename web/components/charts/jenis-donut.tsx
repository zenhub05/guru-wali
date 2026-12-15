"use client";

import React from "react";
import { GraduationCap, Award, Wrench, HeartHandshake } from "lucide-react";

interface JenisDonutProps {
  data: Record<string, number>;
}

export function JenisDonutChart({ data }: JenisDonutProps) {
  const categories = [
    {
      label: "Akademik",
      fullLabel: "Pendampingan Akademik",
      count: data["Pendampingan Akademik"] || 0,
      badgeBg: "bg-amber-400 text-slate-900",
      ringColor: "#67f3d5",
      Icon: GraduationCap,
    },
    {
      label: "Kompetensi",
      fullLabel: "Pengembangan Kompetensi",
      count: data["Pengembangan Kompetensi"] || 0,
      badgeBg: "bg-emerald-400 text-slate-900",
      ringColor: "#4ade80",
      Icon: Award,
    },
    {
      label: "Keterampilan",
      fullLabel: "Pengembangan Keterampilan",
      count: data["Pengembangan Keterampilan"] || 0,
      badgeBg: "bg-cyan-400 text-slate-900",
      ringColor: "#22d3ee",
      Icon: Wrench,
    },
    {
      label: "Karakter",
      fullLabel: "Pembentukan Karakter",
      count: data["Pembentukan Karakter"] || 0,
      badgeBg: "bg-sky-400 text-slate-900",
      ringColor: "#38bdf8",
      Icon: HeartHandshake,
    },
  ];

  const total = categories.reduce((acc, c) => acc + c.count, 0);
  const ringSize = 36;
  const stroke = 3;
  const r = (ringSize - stroke) / 2;
  const circ = 2 * Math.PI * r;

  return (
    <div className="dash-card-teal rounded-2xl p-4 space-y-3">
      {categories.map((cat) => {
        const pct = total > 0 ? Math.round((cat.count / total) * 100) : 0;
        const dash = `${(pct / 100) * circ} ${circ}`;
        const Icon = cat.Icon;

        return (
          <div
            key={cat.label}
            title={`${cat.fullLabel}: ${cat.count} sesi`}
            className="flex items-center justify-between gap-2.5 py-1"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${cat.badgeBg}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{cat.label}</div>
                <div className="text-[10px] text-cyan-200/65 font-mono">{cat.count} sesi</div>
              </div>
            </div>

            <div className="relative flex items-center justify-center shrink-0 w-9 h-9">
              <svg width={ringSize} height={ringSize} className="-rotate-90">
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={r}
                  fill="none"
                  stroke="rgba(125,226,240,0.16)"
                  strokeWidth={stroke}
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={r}
                  fill="none"
                  stroke={cat.ringColor}
                  strokeWidth={stroke}
                  strokeDasharray={dash}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute text-[9px] font-bold text-cyan-50 font-mono">{pct}%</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
