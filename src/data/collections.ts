/**
 * The For him / For her collections: copy and SEO text for each.
 * Every product is unisex (confirmed by the client), so both pages list the same styles,
 * styled on the matching model (photos come from products.ts).
 *
 * ⚠️ PLACEHOLDER copy for the client to approve.
 */
import type { Model } from "./products";

export type Collection = {
  model: Model;
  href: string;
  /** Toggle label, footer link and page eyebrow. */
  label: string;
  /** Page <h1>. "\n" breaks the line. */
  title: string;
  intro: string;
  lookbookTitle: string;
  /** Search result title (the site name is added by the root layout) and description. */
  seoTitle: string;
  description: string;
  /** Button under the homepage "For him / For her" toggle. */
  cta: string;
};

export const collections: Record<Model, Collection> = {
  men: {
    model: "men",
    href: "/for-him",
    label: "For him",
    title: "Built for\nthe grind.",
    intro: "Hoodies, henleys, joggers and compression in premium fabric. Every ARISE piece, styled on him.",
    lookbookTitle: "Styled on him",
    seoTitle: "Gym Wear for Men",
    description:
      "Shop ARISE Original gym wear for men: zip and pullover hoodies, waffle henleys, cotton terry joggers and compression tops. Premium fabric, honest prices, shipped across India.",
    cta: "Shop the full edit for him",
  },
  women: {
    model: "women",
    href: "/for-her",
    label: "For her",
    title: "Made to move\nwith you.",
    intro: "Hoodies, henleys, joggers and compression in premium fabric. Every ARISE piece, styled on her.",
    lookbookTitle: "Styled on her",
    seoTitle: "Gym Wear for Women",
    description:
      "Shop ARISE Original gym wear for women: zip and pullover hoodies, waffle henleys, cotton terry joggers and compression tops. Premium fabric, honest prices, shipped across India.",
    cta: "Shop the full edit for her",
  },
};

/** Display order: homepage toggle and footer. */
export const collectionList = [collections.men, collections.women];
