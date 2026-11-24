import { BestSellers } from "@/components/home/BestSellers";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { Community } from "@/components/home/Community";
import { Hero } from "@/components/home/Hero";
import { LatestProducts } from "@/components/home/LatestProducts";
import { Marquee } from "@/components/home/Marquee";
import { PromoBanner } from "@/components/home/PromoBanner";
import { StatsBar } from "@/components/home/StatsBar";
import { WhyArise } from "@/components/home/WhyArise";
import { promos } from "@/data/home";
import { getActiveCategories, products } from "@/data/products";

// Title, description and canonical come from the root layout defaults.
export default function HomePage() {
  return (
    <>
      <Hero />
      <StatsBar />
      <LatestProducts products={products} categories={getActiveCategories()} />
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
