import type { Metadata, Viewport } from "next";
import { Anybody, Onest } from "next/font/google";
import { siteConfig } from "@/lib/site";
import "./globals.css";

// Brand fonts from the Figma design. Both are open-source (SIL OFL) Google
// Fonts, so commercial web use is allowed. next/font downloads them at build
// time and serves them from our own domain, so browsers never contact Google.
// It also generates size-matched fallbacks to avoid layout shift while loading.
// Variable fonts: one file per subset covers the 400 and 600 weights we use.
// Anybody stays at its default width (wdth 100). Only "latin" is preloaded;
// other subsets load on demand. Onest has no ₹ glyph (Anybody does), so
// prices use the `type-price` style, which sets the whole price in Anybody.
const anybody = Anybody({
  variable: "--font-anybody",
  subsets: ["latin"],
  display: "swap",
});

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
  display: "swap",
});

const title = `${siteConfig.name} — Premium Gym Wear, India`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "ARISE",
    "gym wear India",
    "compression wear",
    "gym hoodies",
    "joggers",
    "gym t-shirts",
    "activewear",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: siteConfig.name,
    title,
    description: siteConfig.description,
    locale: siteConfig.locale,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteConfig.description,
  },
  robots: {
    index: siteConfig.indexable,
    follow: siteConfig.indexable,
  },
};

export const viewport: Viewport = {
  themeColor: "#f1f1f1",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // suppressHydrationWarning: the splash script adds .splash-seen to <html> before React loads,
  // and browser extensions (Grammarly etc.) add attributes to <body>. Both are harmless.
  return (
    <html lang="en" suppressHydrationWarning className={`${anybody.variable} ${onest.variable} h-full antialiased`}>
      <body suppressHydrationWarning className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
