import type { Metadata } from "next";
import { PolicyContact, PolicyPage } from "@/components/ui/PolicyPage";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: "ARISE returns, exchanges, refunds and order cancellations.",
  alternates: { canonical: "/refund-policy" },
};

const { policy, contact, social } = siteConfig;

export default function RefundPolicyPage() {
  return (
    <PolicyPage title={"Refund &\ncancellation"} intro={`Returns and exchanges within ${policy.returnDays} days${siteConfig.cod ? "" : ", refunds to your original payment method"}.`}>
      <h2>Returns and exchanges</h2>
      <p>You can return or exchange an item within {policy.returnDays} days of delivery if it is:</p>
      <ul>
        <li>unworn, unwashed and undamaged,</li>
        <li>in its original packaging with all tags attached.</li>
      </ul>
      <p>For hygiene reasons, items marked as final sale cannot be returned unless they arrive faulty.</p>

      <h2>How to start a return</h2>
      <ol>
        <li>
          Email <a href={`mailto:${contact.email}`}>{contact.email}</a> or DM us on Instagram ({social.instagram.handle})
          with your name, order or payment id, the item and the reason.
        </li>
        <li>We confirm the return and share the return address or arrange a pickup where available.</li>
        <li>Pack the item securely with its tags and send it back.</li>
      </ol>

      <h2>Refunds</h2>
      <p>
        Once we receive and inspect the returned item, we email you to confirm. Approved refunds are issued to{" "}
        {siteConfig.cod ? "your UPI or bank account (we'll ask you for the details)" : "the original payment method (UPI, card or netbanking)"} within 5–7 business days. Your bank may take a few more days to
        show it. Original shipping charges are not refunded unless the item was faulty or we sent the wrong one.
      </p>

      <h2>Exchanges</h2>
      <p>
        Need a different size or colour? We&apos;ll ship the exchange once we receive the original, subject to stock. If
        the new item isn&apos;t available, we&apos;ll refund you instead.
      </p>

      <h2>Faulty or wrong items</h2>
      <p>
        If you receive a faulty, damaged or incorrect item, contact us within 48 hours of delivery with photos. We&apos;ll
        replace it or refund you in full, including shipping, at no extra cost.
      </p>

      <h2>Cancellations</h2>
      <p>
        You can cancel an order before it is dispatched by contacting us. {siteConfig.cod
          ? "Cash on delivery orders cancelled before dispatch cost you nothing."
          : "We'll refund the full amount to your original payment method within 5–7 business days."}{" "}
        Once an order has shipped, it can&apos;t be cancelled, but you can return it
        under this policy.
      </p>
      {!siteConfig.cod && (
        <p>
          If a payment is debited but the order fails, the amount is refunded automatically by Razorpay, usually within 5–7
          business days.
        </p>
      )}

      <PolicyContact />
    </PolicyPage>
  );
}
