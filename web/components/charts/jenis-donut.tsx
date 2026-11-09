"use client";

import React from "react";

interface JenisDonutProps {
  data: Record<string, number>;
}

export function JenisDonutChart({ data }: JenisDonutProps) {
  const categories = [
    { label: "Pendampingan Akademik", count: data["Pendampingan Akademik"] || 0, color: "#1e40af" },
    { label: "Pengembangan Kompetensi", count: data["Pengembangan Kompetensi"] || 0, color: "#4f46e5" },
    { label: "Pengembangan Keterampilan", count: data["Pengembangan Keterampilan"] || 0, color: "#0d9488" },
    { label: "Pembentukan Karakter", count: data["Pembentukan Karakter"] || 0, color: "#d97706" },
  ];

  const total = categories.reduce((acc, c) => acc + c.count, 0);

  // SVG Donut calculation
  const size = 120;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let currentAngle = 0;

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
        Jenis Pendampingan
      </h3>

      <div className="flex items-center gap-6">
        {/* Donut SVG */}
        <div className="relative shrink-0 flex items-center justify-center">
          <svg width={size} height={size} className="transform -rotate-90">
            {total === 0 ? (
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={strokeWidth}
              />
            ) : (
              categories.map((cat) => {
                const strokeDasharray = `${(cat.count / total) * circumference} ${circumference}`;
                const strokeDashoffset = -currentAngle;
                currentAngle += (cat.count / total) * circumference;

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
                  />
                );
              })
            )}
          </svg>
          <div className="absolute text-center">
            <div className="text-lg font-bold font-mono text-slate-900 leading-tight">{total}</div>
            <div className="text-[10px] text-slate-400">Total</div>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-1.5 flex-1 min-w-0 text-xs">
          {categories.map((cat) => (
            <div key={cat.label} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="truncate text-slate-600">{cat.label}</span>
              </div>
              <span className="font-bold font-mono text-slate-900 shrink-0">{cat.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

