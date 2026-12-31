import type { Metadata } from "next";
import Link from "next/link";
import { PolicyContact, PolicyPage } from "@/components/ui/PolicyPage";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you use the ARISE website and buy from us.",
  alternates: { canonical: "/terms" },
};

const { name, contact } = siteConfig;

export default function TermsPage() {
  return (
    <PolicyPage title={"Terms &\nconditions"} intro="The terms that apply when you use this website and buy from us.">
      <p>
        This website is operated by {contact.legalName} (&ldquo;{name}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). By
        using the site or placing an order, you agree to these terms. Please read them along with our{" "}
        <Link href="/privacy-policy">privacy policy</Link>, <Link href="/refund-policy">refund policy</Link> and{" "}
        <Link href="/shipping-policy">shipping policy</Link>.
      </p>

      <h2>Products and prices</h2>
      <ul>
        <li>All prices are in Indian rupees (INR) and include GST.</li>
        <li>We try to show colours and details accurately, but screens vary and slight differences are possible.</li>
        <li>Prices, products and offers can change without notice. The price you pay is the one shown when you place your order.</li>
        <li>If an item is listed at an obviously wrong price, or goes out of stock after you order, we may cancel the order and refund you in full.</li>
      </ul>

      <h2>Orders and payment</h2>
      <p>
        {siteConfig.cod ? (
          <>An order is confirmed when we send you a confirmation. Orders are cash on delivery: you pay the full amount to the courier when the parcel arrives.</>
        ) : (
          <>An order is confirmed when payment succeeds and we send you a confirmation. Payments are processed by Razorpay; by paying you also agree to Razorpay&apos;s terms.</>
        )}{" "}
        We may refuse or cancel an order we suspect is fraudulent, in which
        case any payment is refunded.
      </p>

      <h2>Shipping, returns and refunds</h2>
      <p>
        Delivery is covered by our <Link href="/shipping-policy">shipping policy</Link>, and returns, exchanges,
        cancellations and refunds by our <Link href="/refund-policy">refund and cancellation policy</Link>.
      </p>

      <h2>Use of the website</h2>
      <p>
        You agree not to misuse the site, for example by attempting to break its security, scraping it or placing fake
        orders. All content on the site, including the {name} name, logo, photos and text, belongs to us and may not be
        copied without our permission.
      </p>

      <h2>Liability</h2>
      <p>
        To the extent the law allows, our liability for any order is limited to the amount you paid for it. Nothing in
        these terms limits your rights as a consumer under the Consumer Protection Act, 2019.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of India. Disputes are subject to the jurisdiction of the courts in{" "}
        {contact.jurisdiction}.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms from time to time. The date at the top shows when they last changed.</p>

      <PolicyContact />
    </PolicyPage>
  );
}
