"use client";

import { motion } from "framer-motion";

export function LogoMarquee({ logos }: { logos: string[] }) {
  const items = [...logos, ...logos];

  return (
    <div className="relative overflow-hidden mask-fade-x">
      <motion.div
        className="flex w-max gap-10"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      >
        {items.map((logo, index) => (
          <span key={`${logo}-${index}`} className="whitespace-nowrap text-sm font-semibold text-slate-400 dark:text-slate-500">
            {logo}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
