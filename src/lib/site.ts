/**
 * Central site configuration.
 * Anything brand- or domain-specific lives here so it can be changed in one place.
 */
export const siteConfig = {
  name: "ARISE",
  /**
   * The name used in search results (titles, structured data). People search for "ARISE Original"
   * (the domain), and plain "arise" is a common word, so search titles always carry the full name.
   */
  searchName: "ARISE Original",
  tagline: "Set Your Own Standard.",
  description:
    "ARISE Original: premium gym wear for men and women, made in India and shipped worldwide. Compression tops, hoodies, joggers and henleys in premium fabric at honest prices.",
  // Override per environment with NEXT_PUBLIC_SITE_URL (e.g. preview URLs).
  // Production serves on www (the apex domain redirects there).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ariseoriginal.com",
  locale: "en_IN",
  // Search-engine indexing. On since the COD launch (user's decision, 31 Dec 2026). false puts
  // noindex on every page and drops the sitemap from robots.txt.
  indexable: true,
  /**
   * Online checkout (cart + Razorpay). Off until the client's Razorpay account is live:
   * products then show a "Coming soon" badge and button instead of the bag.
   * Turn on per environment with NEXT_PUBLIC_CHECKOUT_ENABLED=true.
   */
  checkoutEnabled: process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === "true",
  /**
   * TEMPORARY: cash on delivery only, until the client's live Razorpay keys are ready.
   * To go back to Razorpay, set NEXT_PUBLIC_PAYMENT_MODE=razorpay and redeploy.
   */
  cod: process.env.NEXT_PUBLIC_PAYMENT_MODE !== "razorpay",
  // PLACEHOLDER: confirm the free-shipping threshold and the flat fee below it (₹, GST inclusive).
  // Both apply within India. International orders are taken by message for now (checkout is India-only).
  freeShippingOver: 1999,
  shippingFee: 99,
  // PLACEHOLDER: only the Instagram handle appears in the design; confirm all three.
  social: {
    instagram: {
      handle: "@ariseoriginal",
      url: "https://www.instagram.com/ariseoriginal",
      /** Opens a DM thread with the brand in the Instagram app or web. */
      dmUrl: "https://ig.me/m/ariseoriginal",
    },
    // Not linked anywhere yet: re-add to the footer in src/lib/navigation.ts once confirmed.
    tiktok: { url: "https://www.tiktok.com/@ariseoriginal" },
    youtube: { url: "https://www.youtube.com/@ariseoriginal" },
  },
  /**
   * Contact and business details. Razorpay requires visible contact details, a registered
   * business name and an address on the policy pages before it activates payments.
   */
  contact: {
    email: "ariseoriginal.business@gmail.com",
    phone: "+91 75368 71521",
    hours: "24/7",
    /** Must match the business name on the client's Razorpay KYC. */
    legalName: "ariseoriginal",
    /** Hidden everywhere while null. Set it once the client confirms the business address. */
    address: null as string | null,
    /** City whose courts have jurisdiction in the Terms. */
    jurisdiction: "New Delhi",
  },
  /** Policy numbers shown on the policy, FAQ and product pages. PLACEHOLDER: confirm with the client. */
  policy: {
    returnDays: 7,
    dispatchDays: "1–2 business days",
    deliveryDays: "3–7 business days",
    lastUpdated: "31 December 2026",
  },
} as const;
