"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useDictionary } from "@/components/providers/locale-provider";
import { ui } from "@/lib/ui-classes";

export function RoiCalculator() {
  const dict = useDictionary();
  const [locations, setLocations] = useState(3);
  const [transactions, setTransactions] = useState(5000);

  const savings = useMemo(() => {
    const base = locations * 1200 + transactions * 0.08;
    return Math.round(base);
  }, [locations, transactions]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`${ui.card} p-6 lg:p-8`}
    >
      <h3 className={`text-lg font-semibold tracking-tight ${ui.textPrimary}`}>{dict.interactive.roiTitle}</h3>
      <div className="mt-6 space-y-6">
        <label className="block">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className={ui.textSecondary}>{dict.interactive.roiLocations}</span>
            <span className={`font-semibold ${ui.textPrimary}`}>{locations}</span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            value={locations}
            onChange={(e) => setLocations(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-emerald-100 accent-emerald-600 dark:bg-emerald-950"
          />
        </label>
        <label className="block">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className={ui.textSecondary}>{dict.interactive.roiTransactions}</span>
            <span className={`font-semibold ${ui.textPrimary}`}>{transactions.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={500}
            max={50000}
            step={500}
            value={transactions}
            onChange={(e) => setTransactions(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-emerald-100 accent-emerald-600 dark:bg-emerald-950"
          />
        </label>
      </div>
      <motion.div
        key={savings}
        initial={{ scale: 0.96, opacity: 0.6 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mt-6 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white"
      >
        <p className="text-sm text-emerald-100">{dict.interactive.roiSavings}</p>
        <p className="mt-1 text-3xl font-bold tracking-tight">
          EGP {savings.toLocaleString()}{" "}
          <span className="text-base font-medium text-emerald-100">{dict.interactive.roiPerMonth}</span>
        </p>
      </motion.div>
    </motion.div>
  );
}
