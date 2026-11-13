# ARISE — ariseoriginal.com

@AGENTS.md

A custom storefront for **ARISE**, a premium gym-wear brand in India (compression wear, sweatshirts, joggers, hoodies, tees). Tagline: "Set Your Own Standard."

- **Client:** Aryan Malik (sole owner). **Developer:** Ayush (Octernix).
- **Audience:** 16-30, fitness-focused, mostly on mobile. **Positioning:** premium fabric at accessible pricing.
- Mobile-first, prices in INR, locale `en_IN`.

## Rules (non-negotiable)

1. **Git and Vercel belong to the user.** Edit code only. Don't commit, push, merge, switch branches or deploy unless explicitly asked. Read-only git (status, diff, log) is fine. When done, summarise the changes and suggest a commit message.
2. **Use only Ayush's credentials and accounts.** Never use Foxxr accounts, logins or MCP connectors in this project, even if they're available in the session.
3. **Before saying a change is done**, run `npm run lint`, `npm run typecheck` and `npm run build`.
4. **Never copy another brand's** layout, copy, images or branding. YoungLA and Gymshark are mood references only.
5. **Never hardcode or commit secrets.** Keep `.env.example` up to date with every env var (names and comments only).
6. **This Next.js version (16.4.6) has breaking changes.** Read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code.

## Stack (do not substitute)

- Next.js 16.4.6 (App Router, Turbopack, Cache Components), React 19.3, TypeScript
- Tailwind CSS v4, with design tokens defined via `@theme inline` in `src/app/globals.css`
- Hosted on Vercel. `main` deploys to production (www.ariseoriginal.com; the apex domain redirects to www). `develop` deploys to a preview URL.
- No CMS, no database, no Shopify/WooCommerce.
- Payments: Razorpay Standard Checkout only. The Razorpay account is in the client's name, so customer money settles to his bank. The site never touches customer funds.
- Email: Resend. Order log: a Google Sheet.

## Scripts

| Script              | What it does                    |
| ------------------- | ------------------------------- |
| `npm run dev`       | Local dev server                |
| `npm run build`     | Production build                |
| `npm run lint`      | ESLint                          |
| `npm run typecheck` | Generate route types + `tsc`    |

## Current state

- **Phase 1 (done):** a coming-soon page at `/`, a 404 page, a generated OG image, `robots.txt` and the sitemap.
- **Noindexed until launch.** `indexable: false` in `src/lib/site.ts` is the single switch. At launch, set it to `true`.
- **Brand config** (name, tagline, URL, locale) lives in `src/lib/site.ts`.
- **Light theme** (user decision, even though the client leaned dark/moody). Current placeholder tokens: background `#f5f5f4`, foreground `#0a0a0a`, muted `#63635e`, line `#e2e1de`.
- **Product catalog:** `src/data/products.ts` holds 3 clearly labelled placeholder products, types, lookup helpers (`getProductBySlug`, `getProductById`, `getStock`, `isInStock`), `formatPrice` and `toPaise`, plus a validation step that fails the build on bad data. Prices are whole rupees, GST inclusive. Stock is tracked per colour × size.
- **Inter is a placeholder font.** The final fonts come from the designer. They must be licensed for commercial web use and self-hosted via `next/font/local` in `src/fonts/`.

## Waiting on the designer

A Fiverr designer is delivering the logo, a moodboard and a responsive homepage Figma file around **Nov 18-19, 2026**. Until it arrives, **do not build** the homepage visuals, the final palette or accent colour, the final fonts, or header/footer styling. When it arrives, build from it and extend the same design system to every other page.

## Scope

**Agreed with the client (anything else is a change request; flag it):**
- 9 pages: Home, Shop, About, Services, Gallery, Testimonials, Pricing, Contact, FAQ
- A static catalog of up to 20 products
- Razorpay checkout, an email order notification, basic SEO, copywriting
- **Also required for Razorpay account activation:** Terms and Conditions, Privacy Policy, Refund/Cancellation Policy and Shipping Policy pages, plus visible contact details. Build these with placeholder text for the client to approve.

**Out of scope (do not build):** an admin panel or CMS, user accounts/login, a reviews system, Shiprocket/Delhivery API integration (the client ships manually), automated WhatsApp messages, a "customize your product" configurator. A later paid upgrade may add Supabase (row-level security, auth, image storage) plus an admin panel. Don't build towards it now.

## Build plan (design-independent work first)

1. **Semantic light-theme tokens** (background, foreground, muted, accent, line, …) with placeholder values, so the final design only changes token values, not components.
2. ~~Product data model~~ (done: `src/data/products.ts`).
3. **Routes with plain layouts:** `/shop`, `/shop/[slug]`, `/about`, `/contact`, `/faq`, then Services, Gallery, Testimonials, Pricing and the four policy pages. Add every route to `src/app/sitemap.ts`.
4. **Cart and checkout:** cart state with sizes, colours and quantities, then the Razorpay routes under `src/app/api/razorpay/`.
5. **SEO:** per-page metadata, Product JSON-LD, product OG images.
6. **Basic UI components** in `src/components/` (Button, Input, Container, SizeSelector), built on the tokens.

## Razorpay and order recording

1. `POST /api/razorpay/create-order`: create the order server-side. **Never trust an amount sent by the browser.** Compute it from `src/data/products.ts` and check stock.
2. The browser opens Razorpay Checkout with the returned order id. Use **test keys** until the client's Razorpay account is activated.
3. `POST /api/razorpay/verify-payment`: verify the payment signature server-side.
4. `POST /api/razorpay/webhook`: handle `payment.captured` and `payment.failed`, and verify the webhook signature. **The webhook is the source of truth for recording orders**, because customers close the tab before the browser callback fires. Make it idempotent (dedupe by payment id).
5. Put cart items, size/colour and shipping details in the Razorpay order `notes` where they fit, so every order can be traced in the Razorpay dashboard.
6. On a confirmed payment:
   - Email the store owner via Resend.
   - Append a row to a Google Sheet through a service account. The sheet holds customer addresses and phone numbers, so share it only with the client and the developer.
   - Sheet columns: timestamp, razorpay_order_id, razorpay_payment_id, status, name, phone, email, address, items, size/colour, amount, shipping status (left blank for the client to fill in).
7. Handle failed, pending and abandoned payments gracefully in the UI.
8. Env vars: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `NOTIFY_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `GOOGLE_SHEET_ID`. Add them to `.env.example` when you implement this.
9. Known limits of the Sheet: no real querying, no per-row access control, weak under heavy concurrent writes. That's fine for a small store, but don't build features that assume a real database.

## Hosting reminder

Vercel Hobby is for non-commercial use only. **Before real payments go live, remind the user** to move to Vercel Pro or Cloudflare Pages. This is the user's decision.

## Key files

- `README.md`: stack, scripts, structure, Phase 2 layout
- `docs/DEPLOYMENT.md`: Vercel and domain setup
- `src/lib/site.ts`: brand config and the indexing switch
- `src/data/products.ts`: product catalog, prices, stock, catalog validation
- `src/app/layout.tsx`: root metadata, font, viewport
- `src/app/globals.css`: design tokens
- `src/app/sitemap.ts`: add every new route here
