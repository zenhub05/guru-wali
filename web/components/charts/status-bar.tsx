"use client";

import React from "react";

interface StatusBarProps {
  data: Record<string, number>;
  belumDibimbing?: number;
}

export function StatusBarChart({ data, belumDibimbing = 0 }: StatusBarProps) {
  const categories = [
    { label: "Baik", count: data["Baik"] || 0, color: "bg-emerald-500", text: "text-emerald-700" },
    {
      label: "Perlu Perhatian",
      count: data["Perlu Perhatian"] || 0,
      color: "bg-amber-500",
      text: "text-amber-700",
    },
    {
      label: "Butuh Bantuan",
      count: data["Butuh Bantuan"] || 0,
      color: "bg-rose-500",
      text: "text-rose-700",
    },
    {
      label: "Belum Dibimbing",
      count: belumDibimbing,
      color: "bg-slate-400",
      text: "text-slate-600",
    },
  ];

  const max = Math.max(...categories.map((c) => c.count), 1);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
        Distribusi Status Bimbingan
      </h3>

      <div className="space-y-3">
        {categories.map((cat) => {
          const pct = Math.round((cat.count / max) * 100);
          return (
            <div key={cat.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">{cat.label}</span>
                <span className={`font-bold font-mono ${cat.text}`}>{cat.count}</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${cat.color} rounded-full transition-all duration-300`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

