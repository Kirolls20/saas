"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3, Boxes, Calculator, CreditCard, DollarSign, FileText,
  Gift, Globe, LayoutDashboard, PieChart, Receipt, Truck, Users, Utensils
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useDictionary } from "@/components/providers/locale-provider";
import { ui } from "@/lib/ui-classes";

const MODULE_ICONS = [
  Receipt, LayoutDashboard, Boxes, Utensils,
  Calculator, CreditCard, DollarSign, FileText,
  PieChart, Users, Gift, Truck, Globe, BarChart3
] as const;

export function ModuleExplorer() {
  const dict = useDictionary();
  const categories = Object.entries(dict.moduleExplorer.categories);
  const [activeCategory, setActiveCategory] = useState(categories[0][0]);
  const [expanded, setExpanded] = useState<number | null>(null);

  const filtered = dict.moduleExplorer.modules
    .map((m, i) => ({ ...m, icon: MODULE_ICONS[i] }))
    .filter((m) => m.category === activeCategory);

  return (
    <div>
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {categories.map(([key, label]) => (
          <button
            key={key}
            onClick={() => { setActiveCategory(key); setExpanded(null); }}
            className={twMerge(
              "rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:scale-105",
              activeCategory === key
                ? "bg-slate-950 text-white shadow-sm dark:bg-emerald-600"
                : twMerge(ui.border, ui.surface, ui.textSecondary, "hover:border-emerald-300")
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="grid gap-4 sm:grid-cols-2"
        >
          {filtered.map((mod, index) => {
            const Icon = mod.icon;
            const isExpanded = expanded === index;
            return (
              <motion.div
                key={mod.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className={twMerge("overflow-hidden rounded-2xl border transition-all", ui.card, isExpanded && "border-emerald-500/40 shadow-md ring-1 ring-emerald-500/20")}
              >
                <button
                  onClick={() => setExpanded(isExpanded ? null : index)}
                  className="flex w-full items-start gap-4 p-5 text-start"
                  aria-expanded={isExpanded}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className={twMerge("block text-base font-semibold tracking-tight", ui.textPrimary)}>{mod.name}</span>
                    <span className={twMerge("mt-1 block text-xs leading-5", ui.textMuted)}>{mod.description}</span>
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className={twMerge("border-t px-5 pb-5 pt-4", ui.border)}>
                        <ul className="space-y-2">
                          {mod.features.map((f) => (
                            <li key={f} className={twMerge("flex items-center gap-2.5 text-sm", ui.textSecondary)}>
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                              {f}
                            </li>
                          ))}
                        </ul>
                        <div className={twMerge("mt-4 rounded-xl px-4 py-3 text-sm font-medium", "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200")}>
                          {mod.benefit}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
