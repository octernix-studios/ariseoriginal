import { BestSellers } from "@/components/home/BestSellers";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { Community } from "@/components/home/Community";
import { Hero } from "@/components/home/Hero";
import { LatestProducts } from "@/components/home/LatestProducts";
import { Marquee } from "@/components/home/Marquee";
import { PromoBanner } from "@/components/home/PromoBanner";
import { ShopByEdit } from "@/components/home/ShopByEdit";
import { StatsBar } from "@/components/home/StatsBar";
import { WhyArise } from "@/components/home/WhyArise";
import { promos } from "@/data/home";
import { JsonLd } from "@/components/ui/JsonLd";
import { getActiveCategories, products } from "@/data/products";
import { siteConfig } from "@/lib/site";

const { url, contact, social } = siteConfig;

/**
 * Who the brand is, for Google: the store (with "ARISE Original" as its other name, so the brand
 * search finds it) and the website it publishes. Google uses the WebSite name as the site name in results.
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "OnlineStore",
      "@id": `${url}/#organization`,
      name: siteConfig.name,
      alternateName: [siteConfig.searchName, "Arise Original", "ariseoriginal"],
      url: `${url}/`,
      logo: `${url}/brand/arise-sun-icon-black-transparent-bg.png`,
      image: `${url}/opengraph-image`,
      description: siteConfig.description,
      slogan: siteConfig.tagline,
      email: contact.email,
      telephone: contact.phone,
      sameAs: [social.instagram.url],
      contactPoint: { "@type": "ContactPoint", contactType: "customer service", email: contact.email, telephone: contact.phone, areaServed: "IN", availableLanguage: "en" },
    },
    {
      "@type": "WebSite",
      "@id": `${url}/#website`,
      name: siteConfig.searchName,
      alternateName: [siteConfig.name, "ariseoriginal.com"],
      url: `${url}/`,
      inLanguage: "en-IN",
      publisher: { "@id": `${url}/#organization` },
    },
  ],
};

// Title, description and canonical come from the root layout defaults.
export default function HomePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <Hero />
      <StatsBar />
      <LatestProducts products={products} categories={getActiveCategories()} />
      <ShopByEdit />
      <CategoryGrid />
      <Marquee />
      {/* <FlashSale /> is off until there is a real sale with real prices. */}
      <PromoBanner id="promo-compression" promo={promos.compression} />
      <BestSellers />
      <WhyArise />
      <PromoBanner id="promo-long-sleeve" promo={promos.longSleeve} />
      <Community />
    </>
  );
}
