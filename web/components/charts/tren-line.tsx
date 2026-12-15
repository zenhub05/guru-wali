"use client";

import React, { useRef, useState } from "react";
import { fillMonths, type MonthCount } from "./tren-line.ts";
import { gsap, useGSAP } from "@/lib/gsap";

interface TrenLineProps {
  data: MonthCount[];
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];

export function TrenLineChart({ data }: TrenLineProps) {
  const filled = fillMonths(data, 12);
  const total = filled.reduce((acc, m) => acc + m.jumlah, 0);
  const max = Math.max(...filled.map((m) => m.jumlah), 5);
  const chartRef = useRef<HTMLDivElement>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number>(() => {
    const peak = Math.max(...filled.map((m) => m.jumlah));
    const lastPeak = filled.map((m) => m.jumlah).lastIndexOf(peak);
    return lastPeak >= 0 ? lastPeak : filled.length - 1;
  });

  useGSAP(
    () => {
      if (!chartRef.current) return;
      gsap.fromTo(
        ".tren-dot",
        { scale: 0, opacity: 0, transformOrigin: "center center" },
        { scale: 1, opacity: 1, stagger: 0.03, duration: 0.35, ease: "back.out(2)" }
      );
    },
    { dependencies: [total], scope: chartRef }
  );

  const width = 620;
  const height = 175;
  const paddingLeft = 36;
  const paddingRight = 24;
  const paddingTop = 24;
  const paddingBottom = 26;

  const plotWidth = width - paddingLeft - paddingRight;
  const plotHeight = height - paddingTop - paddingBottom;

  const points = filled.map((item, idx) => {
    const x = paddingLeft + (idx / (filled.length - 1)) * plotWidth;
    const y = height - paddingBottom - (item.jumlah / max) * plotHeight;
    return { x, y, ...item, idx };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(height - paddingBottom).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - paddingBottom).toFixed(1)} Z`
      : "";

  const activePoint = points[hoveredIdx] || points[points.length - 1];

  const yTicks = [
    { val: max, y: paddingTop },
    { val: Math.round(max * 0.5), y: paddingTop + plotHeight * 0.5 },
    { val: 0, y: height - paddingBottom },
  ];

  return (
    <div ref={chartRef} className="dash-card rounded-2xl p-5 relative overflow-hidden">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="text-sm font-bold text-white tracking-tight">Statistik Bimbingan</h3>
          <p className="text-[11px] font-medium text-cyan-200/60 mt-0.5">12 bulan terakhir</p>
        </div>
        <span className="text-[11px] font-bold text-[#67f3d5] bg-[#67f3d5]/10 border border-[#67f3d5]/25 px-3 py-1 rounded-full font-mono">
          {total} Sesi
        </span>
      </div>

      <div className="relative w-full select-none">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          <defs>
            <linearGradient id="dashAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38e8ff" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0891b2" stopOpacity="0.04" />
            </linearGradient>
            <filter id="dashGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal Grid */}
          {yTicks.map((tick, i) => (
            <g key={i}>
              <text
                x={paddingLeft - 8}
                y={tick.y + 3}
                textAnchor="end"
                className="text-[9px] font-mono fill-cyan-200/45 select-none"
              >
                {tick.val}
              </text>
              <line
                x1={paddingLeft}
                y1={tick.y}
                x2={width - paddingRight}
                y2={tick.y}
                stroke="rgba(125,226,240,0.14)"
                strokeWidth="1"
              />
            </g>
          ))}

          {/* Vertical subtle grid lines */}
          {points.map((p) => (
            <line
              key={`v-${p.bulan}`}
              x1={p.x}
              y1={paddingTop}
              x2={p.x}
              y2={height - paddingBottom}
              stroke="rgba(125,226,240,0.08)"
              strokeWidth="1"
            />
          ))}

          {/* Glowing Area Fill */}
          {areaPath && <path d={areaPath} fill="url(#dashAreaGrad)" />}

          {/* Glowing Line Stroke */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#67f3d5"
              strokeWidth="2.2"
              strokeLinejoin="round"
              filter="url(#dashGlow)"
            />
          )}

          {/* Nodes & Month Labels */}
          {points.map((p, idx) => {
            const isHovered = idx === hoveredIdx;
            const [, mStr] = p.bulan.split("-");
            const monthLabel = MONTH_NAMES[parseInt(mStr, 10) - 1] || p.bulan;

            return (
              <g
                key={p.bulan}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
              >
                <rect
                  x={p.x - plotWidth / 24}
                  y={paddingTop}
                  width={plotWidth / 12}
                  height={plotHeight + 24}
                  fill="transparent"
                />
                <text
                  x={p.x}
                  y={height - 6}
                  textAnchor="middle"
                  className={`text-[9.5px] font-semibold select-none ${
                    isHovered ? "fill-[#67f3d5]" : "fill-cyan-200/55"
                  }`}
                >
                  {monthLabel}
                </text>
                {isHovered ? (
                  <g>
                    <circle cx={p.x} cy={p.y} r="7" fill="#67f3d5" fillOpacity="0.25" />
                    <circle cx={p.x} cy={p.y} r="3.6" fill="#ffffff" stroke="#22d3ee" strokeWidth="2" />
                  </g>
                ) : (
                  <circle
                    className="tren-dot"
                    cx={p.x}
                    cy={p.y}
                    r="2.6"
                    fill="#cffafe"
                    stroke="#0e7490"
                    strokeWidth="1"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Active Tooltip */}
        {activePoint && (
          <div
            className="absolute pointer-events-none transition-all duration-150 z-10"
            style={{
              left: `${(activePoint.x / width) * 100}%`,
              top: `${Math.max(4, (activePoint.y / height) * 100 - 16)}%`,
              transform: "translate(-50%, -100%)",
            }}
          >
            <div className="bg-[#042430]/95 text-white rounded-xl border border-[#67f3d5]/40 shadow-lg px-2.5 py-1 text-center whitespace-nowrap">
              <span className="text-[11px] font-black text-[#67f3d5]">{activePoint.jumlah}</span>
              <span className="text-[9px] text-cyan-100/80 ml-1">sesi</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
