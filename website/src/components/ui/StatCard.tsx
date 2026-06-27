import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  accent?: "brand" | "success" | "neutral";
}

const accentClass = {
  brand: "text-brand-700",
  success: "text-emerald-600",
  neutral: "text-surface-800",
};

export function StatCard({
  label,
  value,
  hint,
  accent = "brand",
}: StatCardProps) {
  return (
    <div className="panel p-5 transition-all duration-200 hover:shadow-panel">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`text-3xl font-bold mt-1 tracking-tight ${accentClass[accent]}`}>
        {value}
      </p>
      {hint && <p className="text-xs text-slate-400 mt-2">{hint}</p>}
    </div>
  );
}
