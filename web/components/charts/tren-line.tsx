"use client";

import React from "react";
import { fillMonths, type MonthCount } from "./tren-line.ts";

interface TrenLineProps {
  data: MonthCount[];
}

export function TrenLineChart({ data }: TrenLineProps) {
  const filled = fillMonths(data, 12);
  const max = Math.max(...filled.map((m) => m.jumlah), 5);

  const height = 140;
  const width = 480;
  const paddingX = 30;
  const paddingY = 20;
  const plotWidth = width - paddingX * 2;
  const plotHeight = height - paddingY * 2;

  const points = filled.map((item, idx) => {
    const x = paddingX + (idx / (filled.length - 1)) * plotWidth;
    const y = height - paddingY - (item.jumlah / max) * plotHeight;
    return { x, y, ...item };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Tren Bimbingan (12 Bulan)
        </h3>
        <span className="text-[11px] font-mono text-slate-400">
          Total: {filled.reduce((acc, m) => acc + m.jumlah, 0)} bimbingan
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40">
          {/* Horizontal Grid lines */}
          {[0, 0.5, 1].map((ratio) => {
            const y = height - paddingY - ratio * plotHeight;
            return (
              <line
                key={ratio}
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="#f1f5f9"
                strokeWidth="1"
              />
            );
          })}

          {/* Line */}
          <polyline
            fill="none"
            stroke="#1e40af"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />

          {/* Points & Labels */}
          {points.map((p, idx) => (
            <g key={p.bulan}>
              <circle
                cx={p.x}
                cy={p.y}
                r={p.jumlah > 0 ? "4" : "2.5"}
                fill={p.jumlah > 0 ? "#1e40af" : "#94a3b8"}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              {/* Show count on non-zero */}
              {p.jumlah > 0 && (
                <text
                  x={p.x}
                  y={p.y - 8}
                  textAnchor="middle"
                  className="text-[9px] fill-slate-700 font-bold font-mono"
                >
                  {p.jumlah}
                </text>
              )}
              {/* X axis labels for alternate months or first/last */}
              {(idx % 2 === 0 || idx === points.length - 1) && (
                <text
                  x={p.x}
                  y={height - 4}
                  textAnchor="middle"
                  className="text-[9px] fill-slate-400 font-mono"
                >
                  {p.bulan.slice(5)}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

