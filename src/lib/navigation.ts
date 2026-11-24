import { siteConfig } from "./site";

/** Every site link lives here, so header, footer and pages stay in sync. */
export type NavLink = { label: string; href: string; external?: boolean };

export const mainNav: NavLink[] = [
  { label: "Shop", href: "/shop" },
  { label: "Categories", href: "/#categories" },
  { label: "Why ARISE", href: "/about" },
  // No gallery page yet (not enough photos), so this points at the homepage Instagram section.
  { label: "Community", href: "/#community" },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "Latest drop", href: "/shop" },
      { label: "Compression", href: "/shop?category=compression" },
      { label: "Hoodies", href: "/shop?category=hoodies" },
      { label: "Joggers", href: "/shop?category=joggers" },
      { label: "Henleys", href: "/shop?category=tees" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Shipping", href: "/shipping-policy" },
      { label: "Returns", href: "/refund-policy" },
      { label: "Size guide", href: "/faq#size-guide" },
      // Orders ship manually, so tracking requests go through the contact page.
      { label: "Track your order", href: "/contact" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "ARISE",
    links: [
      { label: "Our story", href: "/about" },
      { label: "Our fabric", href: "/about#fabric" },
      { label: "Services", href: "/services" },
      { label: "Pricing", href: "/pricing" },
      { label: "Instagram", href: siteConfig.social.instagram.url, external: true },
      { label: "TikTok", href: siteConfig.social.tiktok.url, external: true },
      { label: "YouTube", href: siteConfig.social.youtube.url, external: true },
    ],
  },
];

export const legalNav: NavLink[] = [
  { label: "Privacy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms" },
  { label: "Refunds", href: "/refund-policy" },
  { label: "Shipping", href: "/shipping-policy" },
];
