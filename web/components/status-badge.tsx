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
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    red: "bg-rose-50 text-rose-700 border-rose-200",
    slate: "bg-slate-50 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorStyles[color]} ${className}`}
    >
      {label}
    </span>
  );
}
