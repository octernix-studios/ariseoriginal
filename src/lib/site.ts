/**
 * Central site configuration.
 * Anything brand- or domain-specific lives here so it can be changed in one place.
 */
export const siteConfig = {
  name: "ARISE",
  tagline: "Set Your Own Standard.",
  description:
    "ARISE — premium gym compression wear, hoodies, joggers and tees, built for those who set their own standard. Launching soon in India.",
  // Override per environment with NEXT_PUBLIC_SITE_URL (e.g. preview URLs).
  // Production serves on www (the apex domain redirects there).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ariseoriginal.com",
  locale: "en_IN",
  // Search-engine indexing. Keep false until launch; set true to let Google index the site.
  indexable: false,
} as const;
