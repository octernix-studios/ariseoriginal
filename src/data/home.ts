/**
 * Homepage copy and imagery, kept apart from the markup so copy edits never touch components.
 * Layout and headings are from the Figma design. Fabric claims come from the client's product
 * sheet (Nov 2026). Prices aren't set yet, so no copy quotes one.
 * "\n" marks the designer's line breaks in headings.
 *
 * ⚠️ PLACEHOLDERS: images are the designer's mock-ups, not the real products.
 */
import { formatPrice, type Category } from "./products";
import { siteConfig } from "@/lib/site";

export type Cta = { label: string; href: string };

export const hero = {
  title: "Made for the\nones who keep\nmoving.",
  body: "Compression, hoodies, henleys and joggers cut from premium fabric, priced like the basics they replace.",
  /**
   * Slideshow. Each slide is a background plus a cut-out model on the SAME canvas size
   * (2048×1028, transparent PNG/WebP), so the model lines up and sits in front of the dotted ARISE.
   * With one slide there's no autoplay or dots; add slides here and they appear automatically.
   */
  slides: [
    {
      background: "/images/home/arise-hero-background.webp",
      model: {
        src: "/images/home/arise-athlete-black-compression-tank.webp",
        alt: "Athlete wearing a black ARISE compression tank top and training shorts, holding a water bottle",
      },
    },
  ],
  ctas: [
    { label: "Shop the latest", href: "/shop" },
    { label: "Shop compression", href: "/shop?category=compression" },
  ],
};

export const stats = [
  { icon: "bag", value: "280 GSM", label: "Cotton terry joggers" },
  { icon: "stretch", value: "23% Spandex", label: "Compression stretch" },
  { icon: "rupee", value: "Honest", label: "Premium, not pricey" },
  { icon: "calendar", value: `${siteConfig.policy.returnDays} Days`, label: "Easy returns" },
] as const;

/** Category cards ("Shop by category"), in display order. */
// Leave `image` out to show the dark "Launching soon" tile, as on product cards without photos.
export const categoryCards: { category: Category; title: string; blurb: string; image?: string }[] = [
  // These reuse product photos. The card crops from the top and its text box covers the bottom
  // ~30%, so pick shots with the garment in the upper two-thirds.
  { category: "compression", title: "Compression", blurb: "Second-skin fit that stays put.", image: "/products/compression-full-sleeve/white/arise-compression-full-sleeve-white-studio-men-front.webp" },
  { category: "hoodies", title: "Hoodies", blurb: "Zip and pullover, for cold starts.", image: "/products/zip-hoodie/grey/arise-zip-hoodie-grey-studio-men-front.webp" },
  { category: "joggers", title: "Joggers", blurb: "280 GSM cotton terry, built to move.", image: "/products/terry-joggers/black/arise-terry-joggers-black-studio-men-side.webp" },
  { category: "tees", title: "Henleys", blurb: "Bio-washed cotton waffle knit.", image: "/products/waffle-henley/acid-wash-grey/arise-waffle-henley-acid-wash-grey-studio-men-front.webp" },
];

export const marquee = [
  `Free shipping over ${formatPrice(siteConfig.freeShippingOver)}`,
  "Nylon-spandex compression",
  "Bio-washed cotton",
  "Premium fabric",
  "Built to rise",
];

/** PLACEHOLDER end time (IST). The flash sale is off the homepage until there is a real sale. */
export const flashSale = { endsAt: "2026-12-31T23:59:59+05:30" };

export const promos: Record<"compression" | "longSleeve", {
  title: string; body: string; image: { src: string; alt: string }; ctas: Cta[];
}> = {
  compression: {
    title: "Second skin. Zero\ndistraction.",
    body: "77% nylon, 23% spandex mesh that moves with every rep and keeps its shape wash after wash. Launching soon.",
    image: { src: "/images/home/man-training-arise-compression-tank-outdoor-gym.webp", alt: "Man training on outdoor parallel bars in a grey ARISE sleeveless compression top" },
    ctas: [
      { label: "Shop compression", href: "/shop?category=compression" },
      { label: "Find your fit", href: "/faq#size-guide" },
    ],
  },
  longSleeve: {
    title: "Strong looks\ngood on you.",
    body: "Built for daily training and cut to move with you. Launching soon.",
    image: { src: "/images/home/woman-squat-arise-long-sleeve-compression-top.webp", alt: "Woman holding a barbell for a back squat in a black ARISE long-sleeve compression top" },
    ctas: [
      { label: "Shop compression", href: "/shop?category=compression" },
      { label: "Shop all", href: "/shop" },
    ],
  },
};

export const whyArise = {
  eyebrow: "Why ARISE",
  title: "Premium fabric.\nHonest price.",
  body: "Most performance brands charge for the logo. We put the budget into the knit.",
  cta: { label: "Feel the difference", href: "/about#fabric" },
  image: { src: "/images/home/fabric.jpg", alt: "Close-up of heavyweight ARISE fleece and its ribbed collar", caption: "Premium fabric, up close" },
  // Grid order: dark, light, light, dark (checkerboard), as in the design.
  features: [
    { label: "280 GSM", title: "Heavier than\nbasics", body: "100% cotton terry joggers with real weight that sit right and keep their shape." },
    { label: "23% Spandex", title: "Moves like\nyou do", body: "Nylon-spandex compression mesh that flexes through every rep and snaps back." },
    { label: "Bio-washed", title: "Soft from\nday one", body: "A 240 GSM cotton waffle henley, bio-washed so it feels broken in from the first wear." },
    { label: "Honest price", title: "Priced like\na basic", body: "Premium construction without the premium-brand markup. Better gear, more of it." },
  ],
};

export const community = {
  images: [
    // Product photos, alternating men and women, none repeated from the category cards.
    { src: "/products/classic-hoodie/black/arise-classic-hoodie-black-studio-men-front.webp", alt: "Man wearing a black ARISE pullover hoodie, hands in the front pocket" },
    { src: "/products/terry-joggers/grey/arise-terry-joggers-grey-women-front.webp", alt: "Woman doing footwork drills in grey ARISE terry joggers" },
    { src: "/products/compression-half-sleeve/white/arise-compression-half-sleeve-white-studio-men-front.webp", alt: "Man wearing a white ARISE half-sleeve compression top" },
    { src: "/products/waffle-henley/black/arise-waffle-henley-black-women-front.webp", alt: "Woman training on a cardio machine in a black ARISE waffle henley" },
    { src: "/products/terry-joggers/black/arise-terry-joggers-black-studio-men-front.webp", alt: "Man wearing black ARISE terry joggers" },
  ],
};
