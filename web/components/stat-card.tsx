import React from "react";
import type { LucideIcon } from "lucide-react";
import { Info, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon?: LucideIcon;
  variant?: "default" | "gradient" | "purple" | "cyan" | "pink";
  trend?: {
    value: string;
    positive?: boolean;
  };
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = "default",
  trend,
}: StatCardProps) {
  if (variant === "gradient") {
    return (
      <div className="card-gradient-featured rounded-2xl p-4 text-white shadow-lg shadow-indigo-500/20 flex flex-col justify-between min-h-[126px] relative overflow-hidden group transition-transform hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          {Icon && (
            <div className="w-9 h-9 rounded-xl bg-white/25 backdrop-blur-md flex items-center justify-center text-white shadow-xs">
              <Icon className="w-4 h-4" />
            </div>
          )}
          {trend && (
            <div className="flex items-center gap-0.5 text-[11px] font-bold text-white bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-xs">
              {trend.positive ? (
                <ArrowUpRight className="w-3 h-3 text-emerald-300" />
              ) : (
                <ArrowDownRight className="w-3 h-3 text-rose-200" />
              )}
              <span>{trend.value}</span>
            </div>
          )}
        </div>

        <div className="mt-3">
          <div className="text-2xl font-black tracking-tight text-white leading-none">
            {value}
          </div>
          <div className="flex items-center justify-between mt-1.5">
            <span className="text-[11px] font-medium text-white/90 truncate">{subtitle || title}</span>
            <Info className="w-3 h-3 text-white/70" />
          </div>
        </div>
      </div>
    );
  }

  const iconPillColors = {
    default: "bg-violet-50 text-violet-600",
    purple: "bg-purple-50 text-purple-600",
    cyan: "bg-cyan-50 text-cyan-600",
    pink: "bg-fuchsia-50 text-fuchsia-600",
  };

  const pillColor = iconPillColors[variant as keyof typeof iconPillColors] || iconPillColors.default;

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between min-h-[126px] group">
      <div className="flex items-center justify-between">
        {Icon && (
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${pillColor}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
        {trend && (
          <div
            className={`flex items-center gap-0.5 text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
              trend.positive ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50"
            }`}
          >
            {trend.positive ? (
              <ArrowUpRight className="w-3 h-3" />
            ) : (
              <ArrowDownRight className="w-3 h-3" />
            )}
            <span>{trend.value}</span>
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="text-2xl font-extrabold tracking-tight text-slate-900 leading-none">
          {value}
        </div>
        <div className="flex items-center justify-between mt-1.5 text-slate-400">
          <span className="text-[11px] font-medium truncate text-slate-500">{subtitle || title}</span>
          <Info className="w-3 h-3 text-slate-300 group-hover:text-violet-400 transition-colors" />
        </div>
      </div>
    </div>
  );
}
