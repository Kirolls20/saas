"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle, ArrowRight, CheckCircle, ChevronDown, Minus, TrendingDown, Zap
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useDictionary } from "@/components/providers/locale-provider";
import { ui } from "@/lib/ui-classes";

export function PainPointSolver() {
  const dict = useDictionary();
  const [open, setOpen] = useState(-1);
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const prefersReducedMotion = useReducedMotion();
  const total = dict.painPoints.items.length;

  function handleToggle(index: number) {
    if (open === index) {
      setOpen(-1);
    } else {
      setOpen(index);
      setSolved((prev) => {
        const next = new Set(prev);
        next.add(index);
        return next;
      });
    }
  }

  const progress = Math.round((solved.size / total) * 100);

  return (
    <div>
      <div className={twMerge("mb-8 overflow-hidden rounded-2xl border p-5", ui.card)}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-emerald-600" />
            <span className={twMerge("text-sm font-semibold", ui.textPrimary)}>
              {solved.size === total ? "All challenges explored!" : `${solved.size} of ${total} explored`}
            </span>
          </div>
          <span className={twMerge("text-xs font-medium", ui.textMuted)}>{progress}%</span>
        </div>
        <div className={twMerge("h-2 w-full overflow-hidden rounded-full", "bg-slate-100 dark:bg-slate-800")}>
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
        <div className="mt-3 flex gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <motion.div
              key={i}
              className={twMerge(
                "h-1.5 flex-1 rounded-full transition-colors",
                solved.has(i) ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"
              )}
              animate={solved.has(i) && !prefersReducedMotion ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {dict.painPoints.items.map((item, index) => {
          const isOpen = open === index;
          const isSolved = solved.has(index);
          return (
            <motion.div
              key={item.problem}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={twMerge(
                "group overflow-hidden rounded-2xl border transition-all duration-300",
                ui.card,
                isOpen && "border-emerald-500/50 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/20",
                !isOpen && isSolved && "border-emerald-500/20"
              )}
            >
              <button
                onClick={() => handleToggle(index)}
                className="flex w-full items-center gap-4 p-5 text-start transition-colors hover:bg-[rgb(var(--elevated)/0.5)]"
                aria-expanded={isOpen}
              >
                <motion.span
                  className={twMerge(
                    "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors",
                    isOpen
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : isSolved
                        ? "bg-emerald-50 text-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-400"
                        : "bg-red-50 text-red-500 dark:bg-red-950/40 dark:text-red-400"
                  )}
                  layout
                >
                  <AnimatePresence mode="wait">
                    {isOpen ? (
                      <motion.span
                        key="solved"
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 90 }}
                        transition={{ duration: 0.25 }}
                      >
                        <CheckCircle className="h-5 w-5" />
                      </motion.span>
                    ) : isSolved ? (
                      <motion.span
                        key="check"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <CheckCircle className="h-5 w-5" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="alert"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <AlertTriangle className="h-5 w-5" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {!isOpen && !isSolved && (
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-red-400 animate-pulse" />
                  )}
                </motion.span>

                <span className="flex-1 min-w-0">
                  <span className={twMerge("block text-sm font-semibold", ui.textPrimary)}>{item.problem}</span>
                  <span className={twMerge("mt-0.5 block text-xs leading-relaxed truncate", ui.textMuted)}>
                    {isOpen ? item.solution : item.problemDescription}
                  </span>
                </span>

                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.25 }}
                  className={twMerge("shrink-0", ui.textMuted)}
                >
                  <ChevronDown className="h-5 w-5" />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className={twMerge("border-t px-5 pb-5 pt-4", ui.border)}>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <motion.div
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1, duration: 0.35 }}
                          className="rounded-xl bg-red-50/80 p-4 dark:bg-red-950/30"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                            <p className="text-xs font-semibold uppercase tracking-wider text-red-500 dark:text-red-400">The problem</p>
                          </div>
                          <p className={twMerge("text-sm leading-6", ui.textSecondary)}>{item.problemDescription}</p>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.2, duration: 0.35 }}
                          className="rounded-xl bg-emerald-50/80 p-4 dark:bg-emerald-950/30"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">How NexPOS solves it</p>
                          </div>
                          <p className={twMerge("text-sm leading-6", ui.textSecondary)}>{item.solutionDescription}</p>
                        </motion.div>
                      </div>

                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.3 }}
                        className="mt-4 flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 px-4 py-3 dark:from-emerald-950/40 dark:to-teal-950/40"
                      >
                        <div className="flex items-center gap-2 text-sm font-medium text-emerald-800 dark:text-emerald-200">
                          <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
                          <span>Powered by: <span className="font-semibold">{item.module}</span></span>
                        </div>
                        <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Solved</span>
                      </motion.div>

                      {index < total - 1 && (
                        <div className="mt-4 flex justify-center">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleToggle(index + 1); }}
                            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                          >
                            Next challenge <ChevronDown className="h-3 w-3 -rotate-90 rtl:rotate-90" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {solved.size === total && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-50 to-teal-50 p-6 text-center dark:from-emerald-950/40 dark:to-teal-950/40"
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/50">
              <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className={twMerge("text-base font-semibold", ui.textPrimary)}>All 6 challenges solved by one platform</p>
            <p className={twMerge("mt-1 text-sm", ui.textSecondary)}>
              NexPOS connects sales, inventory, finance, and operations — so nothing falls through the cracks.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
