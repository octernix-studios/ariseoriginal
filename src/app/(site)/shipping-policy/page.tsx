import type { Metadata } from "next";
import Link from "next/link";
import { PolicyContact, PolicyPage } from "@/components/ui/PolicyPage";
import { formatPrice } from "@/data/products";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "ARISE ships worldwide. Shipping charges, dispatch and delivery times in India and abroad.",
  alternates: { canonical: "/shipping-policy" },
};

const { policy, contact } = siteConfig;

export default function ShippingPolicyPage() {
  return (
    <PolicyPage title="Shipping policy" intro="Where we ship, what it costs and how long it takes.">
      <h2>Where we ship</h2>
      <p>We ship worldwide.</p>
      <ul>
        <li>
          <strong>Within India:</strong> order online and {siteConfig.cod ? "pay in cash on delivery" : "pay at checkout"}.
        </li>
        <li>
          <strong>Outside India:</strong> email <a href={`mailto:${contact.email}`}>{contact.email}</a> or DM us on
          Instagram with the items, sizes and your address. We&apos;ll confirm the shipping cost and delivery time for your
          country before you pay.
        </li>
      </ul>

      <h2>Shipping charges in India</h2>
      <ul>
        <li>Free shipping on orders of {formatPrice(siteConfig.freeShippingOver)} or more.</li>
        <li>A flat fee of {formatPrice(siteConfig.shippingFee)} on orders below that.</li>
      </ul>
      <p>Any shipping charge is shown in your order summary before you order.</p>

      <h2>International shipping charges</h2>
      <p>
        International shipping is quoted per order, based on the destination and parcel weight. Any customs duties or
        import taxes charged by your country are paid by the recipient.
      </p>

      <h2>Dispatch and delivery times</h2>
      <p>
        Orders are packed and dispatched within {policy.dispatchDays} of {siteConfig.cod ? "your order" : "payment"}. Delivery within India normally takes{" "}
        {policy.deliveryDays} after dispatch, depending on your location; we confirm international delivery times with
        your quote. Remote areas may take longer. Orders placed on
        Sundays or public holidays are dispatched on the next business day.
      </p>

      <h2>Tracking</h2>
      <p>
        Check your order any time on the <Link href="/track-order">Track your order</Link> page, with your order number
        and mobile number. The courier and tracking link appear there once it ships. If nothing shows after{" "}
        {policy.dispatchDays}, email{" "}
        <a href={`mailto:${contact.email}`}>{contact.email}</a>.
      </p>

      <h2>Delays and failed deliveries</h2>
      <p>
        Courier delays caused by weather, strikes or other events outside our control can happen. If a parcel is returned
        to us because the address was wrong or nobody was available, we&apos;ll contact you to arrange re-delivery. A
        second shipping charge may apply.
      </p>

      <h2>Damaged or missing parcels</h2>
      <p>
        If your parcel arrives damaged or tampered with, please photograph it and contact us within 48 hours of delivery.
        We&apos;ll arrange a replacement or refund.
      </p>

      <PolicyContact />
    </PolicyPage>
  );
}
