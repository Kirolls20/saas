/** Shared light/dark surface classes for consistent theming */
export const ui = {
  page: "bg-[rgb(var(--page))] text-[rgb(var(--foreground))]",
  surface: "bg-[rgb(var(--surface))]",
  elevated: "bg-[rgb(var(--elevated))]",
  border: "border-[rgb(var(--border-color)/0.8)]",
  textPrimary: "text-[rgb(var(--foreground))]",
  textSecondary: "text-[rgb(var(--muted))]",
  textMuted: "text-slate-500 dark:text-slate-400",
  card: "rounded-2xl border border-[rgb(var(--border-color)/0.8)] bg-[rgb(var(--surface))] shadow-sm",
  cardHover: "transition hover:border-emerald-500/30 hover:shadow-md dark:hover:border-emerald-500/40",
  sectionAlt: "border-y border-[rgb(var(--border-color)/0.6)] bg-[rgb(var(--elevated)/0.5)]",
  header: "border-b border-[rgb(var(--border-color)/0.6)] bg-[rgb(var(--surface)/0.85)] backdrop-blur-xl backdrop-saturate-150",
  input:
    "rounded-xl border border-[rgb(var(--border-color))] bg-[rgb(var(--surface))] text-[rgb(var(--foreground))] outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20",
  btnPrimary:
    "bg-slate-950 text-white shadow-lg shadow-slate-950/10 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-xl dark:bg-emerald-600 dark:shadow-emerald-900/30 dark:hover:bg-emerald-500",
  btnSecondary:
    "border border-[rgb(var(--border-color)/0.8)] bg-[rgb(var(--surface))] text-[rgb(var(--foreground))] shadow-sm hover:-translate-y-0.5 hover:shadow-md dark:hover:border-slate-600",
  btnGhost: "text-[rgb(var(--muted))] hover:bg-[rgb(var(--elevated))] hover:text-[rgb(var(--foreground))]"
} as const;
