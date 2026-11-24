import { ProductCard } from "@/components/product/ProductCard";
import { ProductRail } from "@/components/product/ProductRail";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { products } from "@/data/products";

/**
 * "Coming first": the first drop, pre-launch. Once real sales exist, switch back to
 * getProductsByTag("bestseller") and the "Best sellers" heading.
 */
export function BestSellers() {
  const items = products;
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="bestsellers-title" className="bg-surface py-14 lg:py-15">
      <Container>
        <ProductRail
          label="First-drop products"
          arrowTone="background"
          header={<SectionHeader id="bestsellers-title" eyebrow="First drop" title="Coming first" />}
          items={items.map((p) => <ProductCard key={p.id} product={p} />)}
        />
      </Container>
    </section>
  );
}
