import type { Locale } from "./types";
import { en } from "./en";
import { ar } from "./ar";

const dictionaries = { en, ar } as const;

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? en;
}

export type { Dictionary, Locale, VerticalContent, VerticalKey } from "./types";
