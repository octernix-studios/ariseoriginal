# ARISE — ariseoriginal.com

@AGENTS.md

## What it is

A custom storefront for **ARISE**, a premium gym-wear brand in India (compression wear, sweatshirts, joggers, hoodies, tees). Tagline: "Set Your Own Standard."

- **Client:** Aryan Malik (sole owner). **Developer:** Ayush (Octernix, solo).
- **Audience:** 16-30, fitness-focused, mostly on mobile. **Positioning:** premium fabric at accessible pricing.
- Mobile-first, prices in INR, locale `en_IN`.

## Rules (from the user, non-negotiable)

1. **Git and Vercel belong to the user.** Edit code only. Don't commit, push, merge, switch branches or deploy unless explicitly asked. Read-only git (status, diff, log) is fine. When done, summarise the changes and suggest a commit message.
2. **Use only Ayush's credentials and accounts.** The Foxxr account is only the Claude Code login. Never use Foxxr accounts, logins or claude.ai MCP connectors (Figma, Vercel, Google, etc.) for this project, even if they're available in the session. Git is done as Ayush Sharma (ayushsharmapro18@gmail.com).
3. **Before saying a change is done**, run `npm run lint`, `npm run typecheck` and `npm run build`.
4. **Never copy another brand's** layout, copy, images or branding. YoungLA and Gymshark were mood references for the designer only. **The Figma design is now the source of truth.**
5. **Never hardcode or commit secrets.** Keep `.env.example` up to date with every env var (names and comments only).
6. **Don't invent design.** If the Figma file doesn't show something (a state, a page, a breakpoint), build it plainly from the same tokens and components, then list it for the user to review.
7. **This Next.js version (16.4.6) has breaking changes.** Read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code.

## Stack (do not substitute)

- Next.js 16.4.6 (App Router, Turbopack, Cache Components), React 19.3, TypeScript
- Tailwind CSS v4, with design tokens defined via `@theme inline` in `src/app/globals.css`
- Hosted on Vercel. `main` deploys to production (www.ariseoriginal.com; the apex domain redirects to www). `develop` deploys to a preview URL. The domain is registered on BigRock in the client's name; its DNS records are managed in Hostinger (dns-parking nameservers).
- No CMS, no database, no Shopify/WooCommerce in Phase 1.
- **Payments:** Razorpay Standard Checkout only. It already covers UPI (GPay, PhonePe, Paytm), cards and netbanking, so there's no separate UPI integration. The Razorpay account is in the client's name, so money settles to his bank. The site never touches customer funds.
- **Email:** Resend. **Order log:** a Google Sheet.

## Scripts

| Script              | What it does                    |
| ------------------- | ------------------------------- |
| `npm run dev`       | Local dev server                |
| `npm run build`     | Production build                |
| `npm run lint`      | ESLint                          |
| `npm run typecheck` | Generate route types + `tsc`    |

## Current state

- **Launch build (Nov 2026):** the homepage now lives at `/` (the coming-soon page is gone). Built: `/shop` (category filter via `?category=`), `/shop/[slug]` (Product JSON-LD), `/cart`, `/checkout/success`, About, Contact, FAQ, Services, Pricing, Testimonials and the four policy pages. `/gallery` shows the front-view model photos of every colour, each linking to its product; the header's "Community" link (Figma label) opens it. All copy on these pages is placeholder for the client to approve.
- **Checkout switch:** `checkoutEnabled` in `src/lib/site.ts` (env `NEXT_PUBLIC_CHECKOUT_ENABLED=true`). Off at launch: every product shows a "Coming soon" badge (cards and product page) and a disabled "Coming soon" button, the header bag is hidden and `create-order` refuses. The cart (`src/lib/cart.ts`) and Razorpay routes are fully built behind it.
- **TEMPORARY cash on delivery (31 Dec 2026, branch `cod-feature`):** `siteConfig.cod` is on unless `NEXT_PUBLIC_PAYMENT_MODE=razorpay`. While on, the bag posts to `/api/cod/place-order`, which writes the order to the sheet as "COD" (a failed write fails the order) and sends the emails; `create-order` refuses. Page copy follows the same switch. The Razorpay code is unchanged behind it. To go back: add the live keys, set the variable, redeploy.
- **Checkout hardening (Dec 2026):** the payment window hides wallets, EMI and pay later (`paymentConfig` in `src/lib/razorpay-checkout.ts`). The webhook ignores orders without our `order_no` note, never changes a row that is "Paid" or that the client edited (e.g. "Refunded"), and answers 503 so Razorpay resends when emails hit a temporary failure (for 12 hours). `src/lib/server/rate-limit.ts` limits orders, tracking and sign-ups per IP, in memory only. Security headers are in `next.config.ts`. Stock is not reduced by sales.
- **Forms and toasts:** `Toaster` (`components/ui`, Sonner, user's choice) sits in the `(site)` layout; call `toast.success/error` from `sonner`. Field rules stay plain HTML attributes; `useFieldError` (`src/lib/use-field-error.ts`) replaces the browser bubbles with a message under the field plus one toast. Anything about money or a wrong field must also stay on the page, because toasts disappear.
- **Testimonials are placeholders**, so `/testimonials` is noindexed and kept out of menus and the sitemap until real quotes arrive.
- **Indexed since the COD launch (user's decision, 31 Dec 2026).** `indexable` in `src/lib/site.ts` is the single switch. SEO is ready for launch: Search titles use `siteConfig.searchName` ("ARISE Original", the brand search); the homepage carries OnlineStore + WebSite JSON-LD with that alternate name. Search Console verification: `GOOGLE_SITE_VERIFICATION` env (HTML tag) or DNS.
- **/shop filters:** category tabs, plus Occasion and Availability selects (URL params `?category=&occasion=&availability=`, combinable and shareable) and a "Size chart" pop-up (native popover, `components/shop/SizeChart.tsx`). Occasions (`occasions` per product) and every size chart number (`src/data/sizeChart.ts`) are placeholders for the client to confirm. Availability comes from data (`getAvailability`: launching soon without photos or price), separate from the checkout switch.
- **Shipping:** the client ships worldwide. Copy says so everywhere; international orders go through email/DM for a shipping quote. Checkout, the free-shipping threshold and the flat fee stay India-only until the client gives international rates and enables international payments on Razorpay.
- **For him / For her:** `/for-him` and `/for-her` (copy in `src/data/collections.ts`, layout in `components/shop/CollectionView.tsx`) show every product styled on that model (`ProductImage.model`), plus a lookbook. Products are unisex (client confirmed). On the homepage, `components/home/ShopByEdit.tsx` (not in Figma, added after Latest products; nothing replaced) toggles For him / For her over 4 products with a button to each page. The product page has For him / For her tabs over the gallery (`?for=women` opens that edit; hidden when only one model was shot). The header is unchanged (Figma's 4 links); the footer's Shop column links both pages.
- **Brand config** (name, tagline, URL, locale) lives in `src/lib/site.ts`.
- **Design system (done, from Figma):** colour tokens and named type styles (`type-hero`, `type-heading`, `type-body`, `type-button`, …) live in `src/app/globals.css`. Use these, never raw hex values or one-off font sizes. Only desktop (1440) type sizes were specified; mobile sizes are still to be decided.
- **Global scales (change in one place):** text sizes are the `--fs-*` variables in `globals.css`, which all 20 `type-*` styles read. Page width is `--container-page` (`max-w-page`), gutters are `--gutter`, and text measures are `max-w-prose-text`, `max-w-intro` and `max-w-blurb`. `Container` is the only page-width wrapper. Never use raw `text-*` sizes or `max-w-[…]` page widths.
- **Hero:** layered background → dotted wordmark → cut-out model (`components/home/HeroStage.tsx`), with a cursor pull/parallax effect. Slider-ready: add slides in `hero.slides` in `src/data/home.ts` (same 2048×1028 canvas); dots and autoplay appear with 2 or more slides. Banners keep the Figma 1440×703 ratio on desktop, with a slow Ken Burns zoom.
- **Loading:** `SunLoader` (sun PNG used as a mask, so it takes the text colour), a first-visit `Splash` (pure-CSS fade, once per tab session), `(site)/loading.tsx` between pages, and the `skeleton` utility on image spots.
- **Motion:** one layer in `globals.css` (`--ease-out`, `--dur-fast`, `--dur-base`): eased hovers on all links and buttons, sliding `<details>` accordions (`::details-content`), smooth anchor scrolling and the popover menu slide. Pages fade in via `(site)/template.tsx`, and filtered grids crossfade. All of it is off for reduced motion. The product page uses `ProductGallery`: thumbnails plus hover zoom on desktop, swipe plus thumbnail strip on phones, with its own skeleton `shop/[slug]/loading.tsx`.
- **Keep** the old placeholder product folders in `public/products/` (apex-compression-tee etc.). The user keeps them as references for generating AI product images. They're unused by the site.
- **Image filenames** are SEO-style: `public/products/<slug>/<colour>/arise-<slug>-<colour>-<men|women>-<front|back>.webp`. The client's own shoot (Dec 2026) is `…-<panel-product|panel-men>-<front|side|back>.webp`, 1450×1800 at WebP quality 90, on the hero's panel wall (user's choice): the dark wall as it is for white and grey garments, the same pattern in light grey for black ones, made by `finish_panels.py`. Gallery order: product, then the chosen model. Women's photos are still the old AI gym images (1031×1280), and several show a logo the real garment doesn't have: replace them before launch (Gemini prompts in `design/for-her-prompts/`). Rename a photo whenever it's replaced, because the image cache keeps the old one. Raw photos are in `design/client-photos/`; the retouching scripts are in `C:/Users/user/arise-image-tools`.
- **Fonts:** Anybody (headings) and Onest (body), both free Google Fonts under the SIL OFL licence. They're loaded with `next/font/google`, which self-hosts them at build time. This was chosen over `next/font/local` and is waiting for the user's OK. **Onest has no ₹ glyph**, so every price (₹ sign and digits) is set entirely in Anybody via the `type-price` style. This was the user's decision: one font for the whole price, never split across spans.
- **Logo:** `src/components/Logo.tsx` renders the wordmark using `currentColor`. The SVG source files are in `public/brand/`. PNG brand exports (logos, sun icons, square icons on black/white) are there too. `favicon.ico` (16/32/48), `icon.png` and `apple-icon.png` (180) in `src/app/` come from `arise-icon-black-bg-square.png`; the apple icon is rebuilt from the 288px transparent sun because the square source is only 100×100.
- **Homepage decisions:** build it exactly as designed, with prices in ₹ and the designer's images for now. The client supplies real photos, colours and prices after reviewing the homepage. The placeholder images were cut from `design/Homepage.png` into `public/products/` and `public/images/home/`. The category, promo and fabric images are only partial crops, because text is baked into the export.
- **Deliberate deviations from the design:** "Account" was dropped (accounts are out of scope). The newsletter was built as an extra (user's decision, Dec 2026): sign-ups go to a "Subscribers" tab in the orders Sheet (`src/lib/server/subscribers-sheet.ts`, created on the first sign-up) and get a welcome email; `/unsubscribe` and one-click unsubscribe set the status to "Unsubscribed". No campaign tool: campaigns are sent from Resend with the "Subscribed" rows. The countdown adds a DAYS box when more than 24h remain. Tabs show catalog categories. Every discount badge reads "X% OFF". Copy says "colours" (en_IN spelling).
- **Product catalog (real products, prices, sizes and colours confirmed Dec 2026):** `src/data/products.ts` holds the types, helpers and a build-time validation step. 6 products, all sizes S–L: Zip Hoodie ₹1,399 (Black, Grey), Classic Hoodie ₹1,299 (Black), Waffle Henley ₹899 (Black, Acid Wash Grey), Terry Joggers ₹899 (Black, Grey), Compression Half Sleeve ₹799 and Compression Full Sleeve ₹899 (White, Black; black isn't photographed yet and shows a "Launching soon" tile). `/shop/compression-top` redirects to the compression category (`next.config.ts`). Unused photo folders (zip-hoodie/navy, classic-hoodie/grey) are kept on disk. Photos live per colour, and the product gallery follows the picked colour. `price` is optional: without it the site shows "Price launching soon", there is no JSON-LD offer, and cart/checkout refuse the product. Stock is a placeholder (10 per size). Hoodie fabric is unconfirmed. The flash sale is off the homepage. **50% off (user's decision, Dec 2026):** `compareAtPrice` is double the price on all 6 products; the client did sell them offline at that price, but the site must not mention that. `SaleBanner` (sticky, inside the header) follows those prices and disappears when none is set. The grey Classic Hoodie is photographed but not on sale, and the pink "Athlete" top is on hold. `--subtle` was darkened from the Figma value for WCAG AA.

## Design (arrived; logo variations + homepage only)

The designer delivered a `.fig` file with logo variations and the responsive homepage. There is no moodboard. Claude can't read `.fig` files, so use these sources, in this order:

1. **Exports in `design/`** (gitignored, local only). `Homepage.png` is a 2x export of the 1440 desktop frame, and `design/slices/` holds readable crops of it. The SVG logos and favicons are there too. **There is no mobile frame.** Read the PNGs as images and match them closely.
2. **No Figma MCP.** The user declined every Figma connection, so don't suggest one. If a detail can't be read from the exports, ask the user to check it in Figma.

Once the design is readable:

1. **Tokens first:** colours (background, foreground, muted, accent, line, …), font families and sizes, spacing, radii and button styles all go into `globals.css`. Components use only tokens, never raw hex values.
2. **Fonts:** self-host them (`next/font/google` for Google Fonts, `next/font/local` in `src/fonts/` for anything else). Each font must be licensed for commercial web use. If a font is paid or its licence is unclear, use the closest free Google font as a stand-in and flag the licence. Never download fonts from unofficial sources.
3. **Logo:** put the SVG variations in `public/` or `src/assets/` and build a `Logo` component. Use it in the header, the footer, the favicon (`src/app/icon.*`) and the OG image. Report which variation went where.
4. **Homepage:** mobile-first, matching the mobile and desktop frames. Ask before deviating. Build it on a **noindexed preview route** (e.g. `/home-preview`). The coming-soon page stays at `/` until the user confirms the swap.
5. **Header and footer:** build them from the homepage frames and share them across all pages.
6. **Extend** the same design system to every other page.

## Scope

**Agreed with the client (anything else is a change request; flag it):**
- 9 pages: Home, Shop, About, Services, Gallery, Testimonials, Pricing, Contact, FAQ. Only the homepage is designed; the other eight use the extended design system.
- A static catalog of up to 20 products
- Razorpay checkout, an email order notification, basic SEO, copywriting
- **Also required for Razorpay account activation:** Terms and Conditions, Privacy Policy, Refund/Cancellation Policy and Shipping Policy pages, plus visible contact details. Build these with placeholder text for the client to approve.

**Out of scope (do not build):** an admin panel or CMS, user accounts/login, a reviews system, Shiprocket/Delhivery API integration (the client ships manually), automated WhatsApp messages, a "customize your product" configurator, a separate UPI/GPay/PhonePe/Paytm integration. A later paid upgrade may add an admin panel plus Supabase (row-level security, auth, image storage). Don't build towards it now.

## Build plan (in order, one step at a time; report after each)

1. ~~Design tokens + fonts + logo~~ (done).
2. ~~Product data model~~ (done; placeholder data only, see above).
3. ~~Basic UI components~~ (done for the homepage). `components/ui` has Container, Button/ButtonLink, Icon, Badge, SectionHeader and Logo. `components/product` has ProductCard, Price and ProductRail. `components/layout` has SiteHeader, MobileMenu, SiteFooter and NewsletterForm. Input and SizeSelector come with the product page and cart.
4. ~~Homepage~~ (now live at `/`). The section components are in `components/home`, and the copy is in `src/data/home.ts`. Storefront pages live in the `src/app/(site)/` route group, which adds the header and footer. 
5. ~~Routes~~ (done). `/shop`, `/shop/[slug]`, `/about`, `/contact`, `/faq`, then Services, Gallery, Testimonials, Pricing and the four policy pages. Add every route to `src/app/sitemap.ts`.
6. ~~Cart and checkout~~ (done; behind the checkout switch, needs keys and env vars). cart state with sizes, colours and quantities, then the Razorpay routes under `src/app/api/razorpay/`.
7. ~~SEO~~ (done): per-page metadata, Product JSON-LD and product share cards (`shop/[slug]/opengraph-image.tsx`: first model photo + name, price, colours; prerendered at build, photo converted from WebP by `sharp`, text in Anybody TTFs from `src/assets/fonts/`).

## Razorpay and order recording

1. `POST /api/razorpay/create-order`: create the order server-side. **Never trust an amount sent by the browser.** Compute it from `src/data/products.ts` and check stock.
2. The browser opens Razorpay Checkout with the returned order id. Use **test keys** until the client's Razorpay account is activated.
3. `POST /api/razorpay/verify-payment`: verify the payment signature server-side.
4. `POST /api/razorpay/webhook`: handle `payment.captured` and `payment.failed`, and verify the webhook signature. **The webhook is the source of truth for recording orders**, because customers close the tab before the browser callback fires. Make it idempotent (dedupe by payment id).
5. Put cart items, size/colour and shipping details in the Razorpay order `notes` where they fit, so every order can be traced in the Razorpay dashboard.
6. On a confirmed payment:
   - Email the store owner and the customer via Resend.
   - Update the order's row in the Google Sheet (service account). The row is first added as "Payment pending" by `create-order`, before the payment window opens; the webhook sets Paid/Failed, or adds the row if it's missing. The sheet holds customer addresses and phone numbers, so share it only with the client and the developer.
   - Sheet columns: `ORDER_COLUMNS` in `src/lib/server/orders-sheet.ts`, read by position, so never reorder them. The client fills in shipping status (dropdown), courier and tracking link; `/track-order` shows those to customers who enter the order number (AR-XXXXXXXX) and phone.
   - The Sheet, Google Cloud project (`arise-orders`), Resend and Razorpay accounts all belong to the client's business Gmail.
7. Handle failed, pending and abandoned payments gracefully in the UI.
8. Env vars: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `NOTIFY_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `GOOGLE_SHEET_ID`. Add them to `.env.example` when you implement this.
9. Known limits of the Sheet: no real querying, no per-row access control, weak under heavy concurrent writes. That's fine for a small store, but don't build features that assume a real database.

## Hosting reminder

Vercel Hobby is for non-commercial use only. **Before real payments go live, remind the user** to move to Vercel Pro or Cloudflare Pages. This is the user's decision.

## Working style

- Work in small steps. After each one, say what changed, which files, and whether lint, typecheck and build passed.
- If something is unclear, ask one short question instead of guessing.
- Keep a running list of **things needed from the client or designer** and show it when asked. Currently: hoodie fabric, photos of the black compression tops, women's photos in the real garments, whether the grey Classic Hoodie is sold, the acid wash henley's true colour (it photographs blue-grey), real stock counts, business address (hidden until confirmed), real size chart measurements, which occasions each product fits, international shipping rates (and whether to enable international payments on Razorpay), final copy and policy text, shipping fee and free-shipping threshold, size chart, real testimonials, whether the TikTok/YouTube accounts exist, font licences, Razorpay keys (test, then live) and webhook secret, Resend domain verification and API key.

## Key files

- `README.md`: stack, scripts, structure, Phase 2 layout
- `docs/DEPLOYMENT.md`: Vercel and domain setup
- `src/lib/site.ts`: brand config and the indexing switch
- `src/data/products.ts`: product data model and placeholder products
- `src/app/layout.tsx`: root metadata, font, viewport
- `src/app/globals.css`: design tokens
- `src/app/sitemap.ts`: add every new route here
- `design/`: Figma exports and logo files (gitignored, local only)
