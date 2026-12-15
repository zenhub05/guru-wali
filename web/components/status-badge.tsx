import React from "react";
import type { StatusBimbingan } from "@/lib/types";
import { statusColor } from "./status-badge.ts";

export { statusColor };

interface StatusBadgeProps {
  status?: StatusBimbingan | string | null;
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const color = statusColor(status);
  const label = status || "Belum Dibimbing";

  const colorStyles = {
    green: "bg-emerald-400/15 text-emerald-300 border-emerald-400/35",
    amber: "bg-amber-400/15 text-amber-200 border-amber-400/35",
    red: "bg-rose-500/20 text-rose-200 border-rose-400/40",
    slate: "bg-cyan-300/10 text-cyan-200/80 border-cyan-200/25",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorStyles[color]} ${className}`}
    >
      {label}
    </span>
  );
}
