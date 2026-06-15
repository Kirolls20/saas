"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { twMerge } from "tailwind-merge";
import { useDictionary } from "@/components/providers/locale-provider";
import { ui } from "@/lib/ui-classes";

const BAR_COLORS = ["#059669", "#2563EB", "#F59E0B"];

export function BranchComparison() {
  const dict = useDictionary();
  const [metricIndex, setMetricIndex] = useState(0);
  const { branches, metrics } = dict.branchComparison;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={twMerge("rounded-2xl border p-6 lg:p-8", ui.card)}
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {metrics.map((metric, i) => (
          <button
            key={metric}
            onClick={() => setMetricIndex(i)}
            className={twMerge(
              "rounded-lg px-4 py-2 text-sm font-semibold transition",
              metricIndex === i
                ? "bg-slate-950 text-white dark:bg-emerald-600"
                : twMerge(ui.surface, ui.textSecondary, "hover:bg-[rgb(var(--elevated))]")
            )}
          >
            {metric}
          </button>
        ))}
      </div>
      <div className="space-y-5">
        {branches.map((branch, i) => {
          const value = branch.values[metricIndex];
          const isBest = value === Math.max(...branches.map((b) => b.values[metricIndex]));
          return (
            <div key={branch.name}>
              <div className="mb-2 flex items-center justify-between">
                <span className={twMerge("text-sm font-semibold", ui.textPrimary)}>{branch.name}</span>
                <span className={twMerge("text-sm font-bold", isBest ? "text-emerald-600 dark:text-emerald-400" : ui.textSecondary)}>
                  {value}%
                </span>
              </div>
              <div className={twMerge("h-3 w-full overflow-hidden rounded-full", "bg-slate-100 dark:bg-slate-800")}>
                <motion.div
                  key={`${branch.name}-${metricIndex}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: i * 0.1 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: BAR_COLORS[i] }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className={twMerge("mt-6 grid gap-3 sm:grid-cols-3", "border-t pt-6", ui.border)}>
        {branches.map((branch, i) => (
          <div key={branch.name} className={twMerge("rounded-xl p-4 text-center", ui.surface, "border", ui.border)}>
            <div
              className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: BAR_COLORS[i] }}
            >
              {branch.name.charAt(0)}
            </div>
            <p className={twMerge("text-xs font-medium", ui.textMuted)}>{branch.name}</p>
            <p className={twMerge("mt-1 text-lg font-bold tracking-tight", ui.textPrimary)}>
              {branch.values[metricIndex]}%
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
