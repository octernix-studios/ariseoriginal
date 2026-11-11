# ARISE — ariseoriginal.com

Custom storefront for **ARISE**, a premium gym-wear brand (compression wear, hoodies, joggers, tees) for India.

**Current phase: Phase 1, the coming-soon page.** The full storefront (Phase 2) will be built from the UI/UX designer's homepage design once it's delivered.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, Cache Components) + TypeScript
- Tailwind CSS v4
- Hosted on Vercel
- No CMS, no database, no Shopify/WooCommerce
- Later: Razorpay Standard Checkout

## Getting started

Requires Node.js 20.9+ (`.nvmrc` pins 24).

```bash
npm install
cp .env.example .env.local   # then fill in values if needed
npm run dev                  # http://localhost:3000
```

| Script              | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Local dev server                     |
| `npm run build`     | Production build (run before pushing)|
| `npm run start`     | Serve the production build           |
| `npm run lint`      | ESLint                               |
| `npm run typecheck` | Generate route types + `tsc`         |

## Project structure

```
src/
├── app/
│   ├── layout.tsx            # Root layout, global SEO metadata, font
│   ├── page.tsx              # "/" — coming-soon page
│   ├── globals.css           # Tailwind + placeholder design tokens
│   ├── not-found.tsx         # 404
│   ├── opengraph-image.tsx   # Generated 1200×630 social share image
│   ├── robots.ts             # /robots.txt
│   ├── sitemap.ts            # /sitemap.xml
│   └── api/
│       └── notify/route.ts   # POST launch-signup endpoint
├── components/               # Shared UI components
└── lib/
    └── site.ts               # Brand name, tagline, URL: single source of truth
public/                       # Static assets (logo, images)
```

### Where Phase 2 goes

Phase 2 routes slot into `src/app/` without restructuring, for example:

```
src/app/shop/page.tsx              # /shop
src/app/shop/[slug]/page.tsx       # /shop/:product
src/app/about/page.tsx             # /about
src/app/contact/page.tsx           # /contact
src/app/faq/page.tsx               # /faq
src/app/api/razorpay/...           # Razorpay order + webhook handlers
src/data/products.ts               # Static product catalog
src/fonts/                         # Self-hosted fonts (next/font/local)
```

When adding routes, also add them to `src/app/sitemap.ts`.

**Not built yet** (waiting on the homepage design): core pages, product catalog, Razorpay, final fonts (Cabinet Grotesk + Satoshi or Clash Display + General Sans), colour palette and design system.

## Launch signups

The form on `/` posts to `/api/notify`.

- **With `RESEND_API_KEY` + `RESEND_AUDIENCE_ID` set:** each email is added as a contact to that Resend audience.
- **Without them:** each signup is logged as `[notify] signup: …`. Find these in Vercel → Project → **Logs** (filter for `notify`). Note that Vercel keeps logs only for a limited time, so set up Resend before you start promoting the page.

## Branches & deployment

| Branch    | Deploys to                       |
| --------- | -------------------------------- |
| `main`    | **Production** (ariseoriginal.com) |
| `develop` | Preview URL for testing          |

Work on `develop` (or feature branches off it), check the preview URL, then merge `develop` → `main` to go live.

Full Vercel setup and domain steps: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
