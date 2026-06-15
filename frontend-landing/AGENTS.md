# AGENTS.md

## Overview

NexPOS landing page — a single-page Next.js 14 App Router site with i18n (en/ar), dark mode, and vertical personalization. No tests, no database, no auth.

## Commands

| Task | Command |
|------|---------|
| Dev server | `npm run dev` (localhost:3000) |
| Production build | `npm run build` |
| Lint | `npm run lint` |

No test runner, formatter, or typecheck script is configured. Run `npm run build` as the closest substitute for a full check (it runs the TypeScript compiler via Next.js).

## Architecture

- **Single entry point**: `app/page.tsx` — contains *all* landing sections as local components (~1367 lines). This is the file you'll edit most.
- **Locale routes**: `app/en/page.tsx` and `app/ar/page.tsx` are thin wrappers that pass `locale` prop to the shared `Home` component.
- **Root `/`**: defaults to `Home` with `locale="en"`.
- **i18n**: Custom dictionary system (NOT next-intl). Dictionaries live in `lib/i18n/en.ts` and `lib/i18n/ar.ts`. Type is `Dictionary` in `lib/i18n/types.ts`. Access via `useDictionary()` hook inside `<LocaleProvider>`.
- **Vertical personalization**: URL query `?vertical=pharmacy` (or localStorage) selects industry content. Valid keys: `supermarket`, `pharmacy`, `restaurant`, `retail`, `enterprise`. Defined in `lib/vertical-utils.ts`.
- **Shared UI classes**: `lib/ui-classes.ts` exports a `ui` object with reusable Tailwind class strings for surfaces, borders, text, cards, buttons. Use these instead of hardcoding theme classes.
- **Interactive components**: `components/interactive/` — `tilt-card.tsx`, `roi-calculator.tsx`, `logo-marquee.tsx`.

## Theming

- Dark mode: `class` strategy via `tailwind.config.ts`.
- CSS variables in `app/globals.css` (`:root` and `.dark`): `--page`, `--surface`, `--elevated`, `--foreground`, `--muted`, `--border-color`, `--accent`.
- Reference with `rgb(var(--variable))` in Tailwind, e.g. `bg-[rgb(var(--surface))]`.
- RTL: Arabic pages set `dir="rtl"` via `LocaleDocument` component. CSS handles Arabic font override automatically.

## Environment Variables

All optional. Forms degrade gracefully when API is unreachable (650ms simulated delay, local success state).

- `NEXT_PUBLIC_API_BASE_URL` — backend API root
- `NEXT_PUBLIC_CALENDLY_URL` — defaults to `https://calendly.com/nexpos/demo`
- `NEXT_PUBLIC_DEMO_VIDEO_URL` — YouTube embed URL

## Conventions

- All components are client components (`"use client"`) — this is a client-rendered landing page.
- Use `cn()` (clsx + twMerge) for conditional class merging, defined locally in `page.tsx`.
- Framer Motion for animations; `useReducedMotion()` is respected.
- Lucide React for icons.
- No CSS modules — all styling is Tailwind utility classes.
- Arabic text uses Noto Sans Arabic font (loaded via `next/font/google`).
