"use client";

import React, { useState } from "react";
import { fillMonths, type MonthCount } from "./tren-line.ts";

interface TrenLineProps {
  data: MonthCount[];
}

function getSplinePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];

export function TrenLineChart({ data }: TrenLineProps) {
  const filled = fillMonths(data, 12);
  const total = filled.reduce((acc, m) => acc + m.jumlah, 0);
  const max = Math.max(...filled.map((m) => m.jumlah), 6);

  // Default active point is the last point with non-zero or middle
  const [hoveredIdx, setHoveredIdx] = useState<number>(() => {
    const lastWithData = filled.map((m) => m.jumlah).lastIndexOf(Math.max(...filled.map((m) => m.jumlah)));
    return lastWithData >= 0 ? lastWithData : filled.length - 1;
  });

  const width = 560;
  const height = 210;
  const paddingLeft = 55;
  const paddingRight = 24;
  const paddingTop = 36;
  const paddingBottom = 32;

  const plotWidth = width - paddingLeft - paddingRight;
  const plotHeight = height - paddingTop - paddingBottom;

  const points = filled.map((item, idx) => {
    const x = paddingLeft + (idx / (filled.length - 1)) * plotWidth;
    const y = height - paddingBottom - (item.jumlah / max) * plotHeight;
    return { x, y, ...item, idx };
  });

  const splinePath = getSplinePath(points);
  const activePoint = points[hoveredIdx] || points[points.length - 1];

  const yTicks = [
    { val: max, y: paddingTop },
    { val: Math.round(max * 0.66), y: paddingTop + plotHeight * 0.33 },
    { val: Math.round(max * 0.33), y: paddingTop + plotHeight * 0.66 },
    { val: 0, y: height - paddingBottom },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between relative group">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">Tren Bimbingan</h3>
          <p className="text-[11px] font-medium text-slate-400 mt-0.5">Aktivitas konseling 12 bulan terakhir</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-violet-700 tracking-tight leading-none">{total}</div>
          <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mt-1">Total Sesi</div>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative w-full select-none mt-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-52 overflow-visible"
          onMouseLeave={() => {
            // Keep default selected point on leave
          }}
        >
          {/* Horizontal Grid lines & Left Y Ticks */}
          {yTicks.map((tick, i) => (
            <g key={i}>
              <text
                x={paddingLeft - 10}
                y={tick.y + 3}
                textAnchor="end"
                className="text-[10px] font-mono fill-slate-300 font-medium select-none"
              >
                {tick.val}
              </text>
              <line
                x1={paddingLeft}
                y1={tick.y}
                x2={width - paddingRight}
                y2={tick.y}
                stroke="#f1f5f9"
                strokeWidth="1"
                strokeDasharray={i === 3 ? "" : "3 3"}
              />
            </g>
          ))}

          {/* Active Vertical Drop Line */}
          {activePoint && (
            <g>
              <line
                x1={activePoint.x}
                y1={paddingTop - 10}
                x2={activePoint.x}
                y2={height - paddingBottom}
                stroke="#8b5cf6"
                strokeWidth="1.5"
                strokeOpacity="0.4"
                strokeDasharray="2 2"
              />
            </g>
          )}

          {/* Smooth Spline Curve */}
          <path
            d={splinePath}
            fill="none"
            stroke="#7c3aed"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Trigger Areas & Dots */}
          {points.map((p, idx) => {
            const isHovered = idx === hoveredIdx;
            const [yStr, mStr] = p.bulan.split("-");
            const mIndex = parseInt(mStr, 10) - 1;
            const monthLabel = MONTH_NAMES[mIndex] || p.bulan;

            return (
              <g
                key={p.bulan}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
              >
                {/* Invisible wide hover area */}
                <rect
                  x={p.x - plotWidth / 24}
                  y={paddingTop}
                  width={plotWidth / 12}
                  height={plotHeight + 30}
                  fill="transparent"
                />

                {/* X-axis month label */}
                <text
                  x={p.x}
                  y={height - 10}
                  textAnchor="middle"
                  className={`text-[10px] font-semibold transition-colors select-none ${
                    isHovered ? "fill-violet-700 font-bold" : "fill-slate-400"
                  }`}
                >
                  {monthLabel}
                </text>

                {/* Data point dot on curve */}
                {isHovered ? (
                  <g>
                    <circle cx={p.x} cy={p.y} r="8" fill="#7c3aed" fillOpacity="0.18" />
                    <circle cx={p.x} cy={p.y} r="4.5" fill="#7c3aed" stroke="#ffffff" strokeWidth="2.5" />
                  </g>
                ) : (
                  p.jumlah > 0 && (
                    <circle cx={p.x} cy={p.y} r="2.5" fill="#c4b5fd" />
                  )
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating Dark Pill Tooltip (Persis seperti di video) */}
        {activePoint && (
          <div
            className="absolute pointer-events-none transition-all duration-200 z-10"
            style={{
              left: `${(activePoint.x / width) * 100}%`,
              top: `${Math.max(0, (activePoint.y / height) * 100 - 32)}%`,
              transform: "translate(-50%, -100%)",
            }}
          >
            <div className="bg-slate-900 text-white rounded-xl shadow-xl shadow-slate-900/20 px-3.5 py-1.5 min-w-[90px] text-center border border-slate-800">
              <div className="text-xs font-black tracking-tight leading-tight text-white">
                {activePoint.jumlah.toLocaleString()}
              </div>
              <div className="text-[9px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
                Bimbingan
              </div>
            </div>
            {/* Tooltip caret arrow pointing down */}
            <div className="w-2 h-2 bg-slate-900 rotate-45 mx-auto -mt-1 border-r border-b border-slate-800" />
          </div>
        )}
      </div>
    </div>
  );
}
