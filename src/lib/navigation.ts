import { collectionList } from "@/data/collections";
import { siteConfig } from "./site";

/** Every site link lives here, so header, footer and pages stay in sync. */
export type NavLink = {
  label: string;
  href: string;
  external?: boolean;
  /** Sub-links: a dropdown in the desktop header, an indented list in the phone menu. */
  children?: NavLink[];
};

export const mainNav: NavLink[] = [
  {
    label: "Shop",
    href: "/shop",
    // Dropdown (not in Figma): the For him / For her pages, without adding header links.
    children: [{ label: "Shop all", href: "/shop" }, ...collectionList.map((c) => ({ label: c.label, href: c.href }))],
  },
  { label: "Categories", href: "/#categories" },
  { label: "Why ARISE", href: "/about" },
  // Label from the Figma header; it opens the Gallery page.
  { label: "Community", href: "/gallery" },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "Latest drop", href: "/shop" },
      ...collectionList.map((c) => ({ label: c.label, href: c.href })),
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
      { label: "Gallery", href: "/gallery" },
      { label: "Services", href: "/services" },
      { label: "Pricing", href: "/pricing" },
      { label: "Instagram", href: siteConfig.social.instagram.url, external: true },
      // TikTok and YouTube hidden until the client confirms the accounts exist (URLs kept in site.ts).
    ],
  },
];

export const legalNav: NavLink[] = [
  { label: "Privacy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms" },
  { label: "Refunds", href: "/refund-policy" },
  { label: "Shipping", href: "/shipping-policy" },
];
