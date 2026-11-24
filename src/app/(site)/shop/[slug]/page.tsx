import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Price } from "@/components/product/Price";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductView } from "@/components/product/ProductView";
import { ProductRail } from "@/components/product/ProductRail";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  categoryLabels,
  formatPrice,
  getAllImages,
  getDiscountPercent,
  getProductBySlug,
  hasPrice,
  isInStock,
  isOnSale,
  products,
} from "@/data/products";
import { siteConfig } from "@/lib/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const product = getProductBySlug((await params).slug);
  if (!product) return {};
  const price = hasPrice(product) ? formatPrice(product.price) : "Launching soon";
  const description = `${product.name} by ARISE. ${price}, in ${product.colours.length} ${product.colours.length === 1 ? "colour" : "colours"}. Premium gym wear shipped across India.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/shop/${product.slug}` },
    // The share image comes from ./opengraph-image.tsx.
    openGraph: { title: product.name, description, url: `/shop/${product.slug}` },
    twitter: { card: "summary_large_image", title: product.name, description },
  };
}

const { policy, freeShippingOver } = siteConfig;
const summaryClass =
  "type-button flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden";

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const product = getProductBySlug((await params).slug);
  if (!product) notFound();

  const related = [
    ...products.filter((p) => p.id !== product.id && p.category === product.category),
    ...products.filter((p) => p.id !== product.id && p.category !== product.category),
  ].slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: getAllImages(product).map((i) => new URL(i.src, siteConfig.url).href),
    sku: product.id,
    brand: { "@type": "Brand", name: siteConfig.name },
    category: categoryLabels[product.category],
    // No offer until the product has a price (Google rejects offers without one).
    ...(hasPrice(product) && {
      offers: {
        "@type": "Offer",
        url: `${siteConfig.url}/shop/${product.slug}`,
        price: product.price,
        priceCurrency: "INR",
        availability: isInStock(product) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
      },
    }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <Container className="pt-4 pb-14 lg:pt-8 lg:pb-20">
        <nav aria-label="Breadcrumb" className="type-caption text-muted">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/shop" className="hover:text-foreground">Shop</Link> /</li>
            <li>
              <Link href={`/shop?category=${product.category}`} className="hover:text-foreground">
                {categoryLabels[product.category]}
              </Link>{" "}
              /
            </li>
            <li aria-current="page" className="text-foreground">{product.name}</li>
          </ol>
        </nav>

        <ProductView
          product={product}
          info={
            <>
              {!siteConfig.checkoutEnabled ? (
                <Badge>Coming soon</Badge>
              ) : (
                isOnSale(product) && <Badge tone="accent">{getDiscountPercent(product)}% off</Badge>
              )}
              <h1 className="type-heading mt-3">{product.name}</h1>
              <Price product={product} className="mt-3" />
              {hasPrice(product) && <p className="type-caption mt-1 text-muted">Inclusive of all taxes</p>}
            </>
          }
          details={
            <>
              <ul className="type-small mt-8 space-y-3 border-t border-line pt-6 text-muted">
                <li className="flex gap-3">
                  <Icon name="truck" />
                  Free shipping across India on orders over {formatPrice(freeShippingOver)}. Ships in {policy.dispatchDays}.
                </li>
                <li className="flex gap-3">
                  <Icon name="calendar" />
                  {policy.returnDays}-day returns and size exchanges.
                </li>
              </ul>

              <div className="mt-6 border-t border-line">
                <details className="group border-b border-line" open>
                  <summary className={summaryClass}>
                    Description
                    <Icon name="chevronDown" className="transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="type-body pb-6 text-muted">{product.description}</p>
                </details>
                {product.details && (
                  <details className="group border-b border-line" open>
                    <summary className={summaryClass}>
                      Fabric &amp; details
                      <Icon name="chevronDown" className="transition-transform group-open:rotate-180" />
                    </summary>
                    <ul className="type-body list-disc space-y-1 pb-6 pl-5 text-muted">
                      {product.details.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </details>
                )}
                <details className="group border-b border-line">
                  <summary className={summaryClass}>
                    Shipping &amp; returns
                    <Icon name="chevronDown" className="transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="type-body space-y-3 pb-6 text-muted">
                    <p>
                      Orders ship in {policy.dispatchDays} and usually arrive in {policy.deliveryDays}. Free shipping over{" "}
                      {formatPrice(freeShippingOver)}, otherwise {formatPrice(siteConfig.shippingFee)}.
                    </p>
                    <p>
                      Unworn items with tags can be returned or exchanged within {policy.returnDays} days.{" "}
                      <Link href="/refund-policy" className="text-foreground underline underline-offset-4">
                        Read the refund policy
                      </Link>
                      .
                    </p>
                  </div>
                </details>
              </div>
            </>
          }
        />
      </Container>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-surface py-14 lg:py-15">
          <Container>
            <ProductRail
              label="You may also like"
              arrowTone="background"
              header={<SectionHeader id="related-title" eyebrow="Keep looking" title="You may also like" />}
              items={related.map((p) => <ProductCard key={p.id} product={p} />)}
            />
          </Container>
        </section>
      )}
    </>
  );
}
