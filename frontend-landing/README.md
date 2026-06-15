# NexPOS Landing Page

Premium Next.js landing page for NexPOS, an ERP SaaS platform for supermarkets, pharmacies, restaurants, retail chains, and enterprise teams.

## Stack

- Next.js 14 App Router
- React 18 + TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React icons
- shadcn-style local UI primitives

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Personalized vertical routes are driven by query string:

```bash
http://localhost:3000?vertical=pharmacy
http://localhost:3000?vertical=restaurant
```

## Environment Variables

```bash
NEXT_PUBLIC_API_BASE_URL=https://api.nexpos.com
NEXT_PUBLIC_CALENDLY_URL=https://calendly.com/nexpos/demo
NEXT_PUBLIC_DEMO_VIDEO_URL=https://www.youtube.com/embed/dQw4w9WgXcQ
```

When `NEXT_PUBLIC_API_BASE_URL` is missing or offline, forms keep the page usable with graceful local success states.

## Backend Endpoints Used

- `POST /api/v1/leads/`
- `GET /api/v1/landing/content/?vertical={vertical}` (prepared fallback content is included)
- `GET /api/v1/landing/stats/` (static counters display if unavailable)
- `POST /api/v1/demo-requests/`
- `POST /api/v1/newsletter/subscribe/`

## Included Sections

- Personalized hero with live POS demo widget
- Vertical solution tabs and screenshots
- Interactive platform architecture
- Module accordion
- Backend technology showcase
- Pricing calculator and comparison
- Social proof, results, integrations, FAQ, and final CTA
- SEO metadata, hreflang placeholders, and JSON-LD structured data
