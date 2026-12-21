import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogView, ShopCatalog } from "@/components/shop/ShopCatalog";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getActiveCategories } from "@/data/products";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Shop ARISE compression, hoodies, henleys and joggers. Premium gym wear at honest prices, shipped worldwide.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  const categories = getActiveCategories();

  return (
    <>
      <PageHeader eyebrow="Shop" title="Shop all" intro="Training staples cut from premium fabric. Filter by category, occasion or availability, or browse everything." />
      <Container className="pt-6 pb-14 lg:pt-8 lg:pb-20">
        {/* The filter reads the URL on the client; the fallback (all products) is prerendered. */}
        <Suspense fallback={<CatalogView filters={{}} categories={categories} />}>
          <ShopCatalog categories={categories} />
        </Suspense>
      </Container>
    </>
  );
}
