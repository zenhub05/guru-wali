"use client";

import React from "react";

interface StatusBarProps {
  data: Record<string, number>;
  belumDibimbing?: number;
}

export function StatusBarChart({ data, belumDibimbing = 0 }: StatusBarProps) {
  const categories = [
    { label: "Baik", count: data["Baik"] || 0, color: "#22d3ee", barClass: "border-l-[#22d3ee]" },
    { label: "Perlu Perhatian", count: data["Perlu Perhatian"] || 0, color: "#4ade80", barClass: "border-l-[#4ade80]" },
    { label: "Butuh Bantuan", count: data["Butuh Bantuan"] || 0, color: "#e879f9", barClass: "border-l-[#e879f9]" },
    { label: "Belum Dibimbing", count: belumDibimbing, color: "#6366f1", barClass: "border-l-[#6366f1]" },
  ];

  const total = categories.reduce((acc, c) => acc + c.count, 0);

  const size = 148;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let currentAngle = 0;

  return (
    <div className="dash-card-teal rounded-2xl p-5 flex flex-col justify-between h-full">
      {/* Neon Multi-Color Donut (matches dash.jpg Management left card) */}
      <div className="relative flex items-center justify-center my-1">
        <svg width={size} height={size} className="transform -rotate-90 drop-shadow-[0_0_14px_rgba(34,211,238,0.28)]">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius - 10}
            fill="rgba(5, 42, 56, 0.55)"
            stroke="rgba(125, 226, 240, 0.16)"
            strokeWidth="1"
          />
          {total === 0 ? (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(125, 226, 240, 0.16)"
              strokeWidth={strokeWidth}
            />
          ) : (
            categories.map((cat) => {
              const segLen = (cat.count / total) * circumference;
              const strokeDasharray = `${segLen} ${circumference}`;
              const strokeDashoffset = -currentAngle;
              currentAngle += segLen;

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

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-[11px] font-bold text-cyan-100 leading-tight">Kondisi</span>
          <span className="text-[11px] font-bold text-[#67f3d5] leading-tight">Siswa</span>
          <span className="text-[10px] font-mono text-cyan-200/70 mt-0.5">{total} Total</span>
        </div>
      </div>

      {/* 2x2 Colored-Left-Border Legend Tiles (matches dash.jpg 40%/30%/20%/10% grid) */}
      <div className="grid grid-cols-2 gap-2.5 mt-4">
        {categories.map((cat) => {
          const pct = total > 0 ? Math.round((cat.count / total) * 100) : 0;
          return (
            <div
              key={cat.label}
              className={`rounded-lg bg-[#063242]/55 border border-cyan-200/10 border-l-4 ${cat.barClass} px-2.5 py-2`}
            >
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-xs font-black text-white font-mono">{pct}%</span>
                <span className="text-[10px] font-mono text-cyan-200/70">{cat.count}</span>
              </div>
              <div className="text-[10px] font-medium text-cyan-100/75 truncate mt-0.5">{cat.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
