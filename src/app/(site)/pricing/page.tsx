import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { categoryLabels, formatPrice, getActiveCategories, getProductsByCategory, hasPrice } from "@/data/products";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pricing",
  description: "ARISE prices by category, shipping charges and payment options. All prices include GST.",
  alternates: { canonical: "/pricing" },
};

/** Price range per category, straight from the catalog, so it never goes stale. */
const rows = getActiveCategories().map((category) => {
  const styles = getProductsByCategory(category);
  const prices = styles.filter(hasPrice).map((p) => p.price);
  const [min, max] = [Math.min(...prices), Math.max(...prices)];
  const range = prices.length === 0 ? "Launching soon" : min === max ? formatPrice(min) : `${formatPrice(min)} – ${formatPrice(max)}`;
  return { category, range, count: styles.length };
});

export default function PricingPage() {
  return (
    <>
      <PageHeader eyebrow="Pricing" title={"Premium fabric.\nHonest price."} intro="No logo tax, no hidden charges. What you see is what you pay, GST included." />
      <Container className="py-12 lg:py-15">
        <section aria-labelledby="ranges-title">
          <h2 id="ranges-title" className="type-feature">Prices by category</h2>
          <table className="mt-6 w-full border-collapse text-left">
            <thead>
              <tr className="type-eyebrow border-b border-line text-muted">
                <th scope="col" className="py-3 font-normal">Category</th>
                <th scope="col" className="py-3 font-normal">Styles</th>
                <th scope="col" className="py-3 text-right font-normal">Price</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.category} className="border-b border-line">
                  <th scope="row" className="type-title py-5">
                    <Link href={`/shop?category=${r.category}`} className="hover:text-muted">{categoryLabels[r.category]}</Link>
                  </th>
                  <td className="type-ui py-5 text-muted">{r.count}</td>
                  <td className="type-price py-5 text-right">
                    {r.range}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="mt-15 grid gap-12 lg:grid-cols-2">
          <Prose>
            <h2>Shipping</h2>
            <ul>
              <li>Free shipping across India on orders over <strong>{formatPrice(siteConfig.freeShippingOver)}</strong>.</li>
              <li>A flat <strong>{formatPrice(siteConfig.shippingFee)}</strong> on smaller orders, shown before you pay.</li>
              <li>Dispatched in {siteConfig.policy.dispatchDays}.</li>
              <li>Shipping outside India is quoted per order: message us with your address.</li>
            </ul>
          </Prose>
          <Prose>
            <h2>Payment</h2>
            <ul>
              <li>All prices include GST.</li>
              <li>{siteConfig.cod ? "Cash on delivery across India." : "Pay by UPI, card or netbanking through Razorpay."}</li>
              <li>Sale prices show the original price struck through, so you always see the saving.</li>
            </ul>
          </Prose>
        </div>

        <div className="mt-15">
          <ButtonLink href="/shop">Shop all</ButtonLink>
        </div>
      </Container>
    </>
  );
}
