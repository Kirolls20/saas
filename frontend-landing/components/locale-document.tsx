"use client";

import { useEffect } from "react";
import { useLocale } from "@/components/providers/locale-provider";

export function LocaleDocument() {
  const { locale, dict } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dict.dir;
  }, [locale, dict.dir]);

  return null;
}
