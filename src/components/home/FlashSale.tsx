import { ProductCard } from "@/components/product/ProductCard";
import { ProductRail } from "@/components/product/ProductRail";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { flashSale } from "@/data/home";
import { getSaleProducts } from "@/data/products";
import { Countdown, UntilEnd } from "./Countdown";

/** Products with a `compareAtPrice`, a live countdown, and the section disappears when the sale ends. */
export function FlashSale() {
  const items = getSaleProducts();
  if (items.length === 0) return null;

  return (
    <UntilEnd endsAt={flashSale.endsAt}>
      <section aria-labelledby="sale-title" className="py-14 lg:py-15">
        <Container>
          <ProductRail
            label="Flash sale products"
            header={
              <SectionHeader id="sale-title" eyebrow="Limited time" title="Flash sale">
                <Countdown endsAt={flashSale.endsAt} />
              </SectionHeader>
            }
            items={items.map((p) => <ProductCard key={p.id} product={p} variant="sale" />)}
          />
        </Container>
      </section>
    </UntilEnd>
  );
}
