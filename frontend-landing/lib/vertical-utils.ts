import type { Dictionary, VerticalContent, VerticalKey } from "@/lib/i18n";

export const VERTICAL_ACCENTS: Record<Exclude<VerticalKey, "default">, string> = {
  supermarket: "#059669",
  pharmacy: "#2563EB",
  restaurant: "#EA580C",
  cafe: "#92400E",
  enterprise: "#0F172A"
};

export const CASE_STUDY_ACCENTS = ["#059669", "#EA580C", "#2563EB"] as const;

export type RuntimeVertical = VerticalContent & {
  key: Exclude<VerticalKey, "default">;
  accent: string;
};

export function getVerticalList(dict: Dictionary): RuntimeVertical[] {
  const keys: Array<Exclude<VerticalKey, "default">> = ["supermarket", "pharmacy", "restaurant", "cafe", "enterprise"];
  return keys.map((key) => ({
    key,
    ...dict.verticals[key],
    accent: VERTICAL_ACCENTS[key]
  }));
}

export function getDefaultVertical(dict: Dictionary): VerticalContent & { key: VerticalKey; accent: string } {
  return {
    key: "default",
    ...dict.defaultVertical,
    accent: "#059669"
  };
}

export type SelectedVertical = ReturnType<typeof getDefaultVertical> | RuntimeVertical;

export function resolveVertical(
  dict: Dictionary,
  verticalKey: VerticalKey
): SelectedVertical {
  if (verticalKey === "default") return getDefaultVertical(dict);
  const found = getVerticalList(dict).find((v) => v.key === verticalKey);
  return found ?? getDefaultVertical(dict);
}
