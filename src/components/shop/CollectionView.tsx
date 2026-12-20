import { LookbookGrid } from "@/components/product/LookbookGrid";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { collections, type Collection } from "@/data/collections";
import { getLookbook, products } from "@/data/products";
import { siteConfig } from "@/lib/site";

/** The For him / For her page: product grid on that model, its lookbook, then a link to the other edit. */
export function CollectionView({ collection }: { collection: Collection }) {
  const other = collections[collection.model === "men" ? "women" : "men"];
  const shots = getLookbook(collection.model);

  // Lets Google read the page as a list of products.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${collection.seoTitle} | ${siteConfig.searchName}`,
    description: collection.description,
    url: `${siteConfig.url}${collection.href}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteConfig.url}/shop/${p.slug}`, name: p.name })),
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHeader eyebrow={collection.label} title={collection.title} intro={collection.intro} />

      <Container className="pt-6 pb-14 lg:pt-8 lg:pb-20">
        <p className="type-caption text-muted">
          {products.length} {products.length === 1 ? "style" : "styles"}
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-10">
          {products.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} model={collection.model} />
            </li>
          ))}
        </ul>
      </Container>

      {shots.length > 0 && (
        <section aria-labelledby="lookbook-title" className="bg-surface py-14 lg:py-15">
          <Container>
            <SectionHeader id="lookbook-title" eyebrow="Lookbook" title={collection.lookbookTitle} />
            <div className="mt-8 lg:mt-10">
              <LookbookGrid shots={shots} />
            </div>
          </Container>
        </section>
      )}

      <Container className="py-14 text-center lg:py-20">
        <p className="type-eyebrow text-muted">Shopping for someone else?</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <ButtonLink href={other.href}>Shop {other.label.toLowerCase()}</ButtonLink>
          <ButtonLink href="/shop" variant="link">
            Shop all
          </ButtonLink>
        </div>
      </Container>
    </>
  );
}
