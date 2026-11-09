import React from "react";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon?: LucideIcon;
  variant?: "default" | "success" | "warning" | "danger" | "blue";
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = "default",
}: StatCardProps) {
  const variantStyles = {
    default: "border-slate-200 bg-white",
    blue: "border-blue-200 bg-blue-50/20",
    success: "border-emerald-200 bg-emerald-50/20",
    warning: "border-amber-200 bg-amber-50/20",
    danger: "border-rose-200 bg-rose-50/20",
  };

  const iconStyles = {
    default: "text-slate-600 bg-slate-100",
    blue: "text-blue-800 bg-blue-100",
    success: "text-emerald-700 bg-emerald-100",
    warning: "text-amber-700 bg-amber-100",
    danger: "text-rose-700 bg-rose-100",
  };

  return (
    <div
      className={`rounded-lg border p-4 shadow-xs flex items-center justify-between ${variantStyles[variant]}`}
    >
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </div>
        <div className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
          {value}
        </div>
        {subtitle && (
          <div className="text-[11px] text-slate-400 mt-0.5">{subtitle}</div>
        )}
      </div>

      {Icon && (
        <div className={`p-2.5 rounded-lg ${iconStyles[variant]}`}>
          <Icon className="w-5 h-5 shrink-0" />
        </div>
      )}
    </div>
  );
}

