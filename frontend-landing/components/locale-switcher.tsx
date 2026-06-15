"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { useDictionary } from "@/components/providers/locale-provider";
import { ui } from "@/lib/ui-classes";
import { twMerge } from "tailwind-merge";

export function LocaleSwitcher({ className }: { className?: string }) {
  const pathname = usePathname();
  const dict = useDictionary();
  const isArabic = pathname.startsWith("/ar");
  const target = isArabic ? "/en" : "/ar";
  const label = isArabic ? "EN" : "عربي";

  return (
    <Link
      href={target}
      aria-label={dict.interactive.language}
      className={twMerge(
        "inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-md",
        ui.border,
        ui.surface,
        ui.textPrimary,
        className
      )}
    >
      <Languages className="h-4 w-4 text-emerald-600" />
      {label}
    </Link>
  );
}
