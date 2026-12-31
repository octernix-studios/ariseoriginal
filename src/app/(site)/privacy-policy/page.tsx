import type { Metadata } from "next";
import { PolicyContact, PolicyPage } from "@/components/ui/PolicyPage";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ARISE collects, uses and protects your personal information.",
  alternates: { canonical: "/privacy-policy" },
};

const { name, contact } = siteConfig;

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage title="Privacy policy" intro="What we collect, why we collect it, and how we keep it safe.">
      <p>
        This policy explains how {contact.legalName} (&ldquo;{name}&rdquo;, &ldquo;we&rdquo;) handles personal information
        when you visit {siteConfig.url.replace(/^https?:\/\//, "")} or buy from us. It is written to comply with the
        Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Order details:</strong> your name, phone number, email and shipping address, and the items you buy. {siteConfig.cod ? "We save these when you place an order." : "We save these when you continue to payment, even if the payment isn't completed."}</li>
        <li><strong>Payment details:</strong> {siteConfig.cod ? "orders are cash on delivery, so we don't collect any card or bank details at checkout. If we owe you a refund, we'll ask where to send it." : "handled entirely by Razorpay. We receive a payment id and status, never your card, UPI or bank credentials."}</li>
        <li><strong>Newsletter:</strong> your email address and the date you signed up, if you join our list.</li>
        <li><strong>Messages:</strong> anything you send us by email, phone or Instagram.</li>
        <li><strong>Technical data:</strong> basic, anonymous information your browser sends (device type, pages visited), used to keep the site working.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To process, ship and support your order, including returns and refunds.</li>
        <li>To contact you about your order.</li>
        <li>To send you news about drops and offers, only if you signed up. Every newsletter has an unsubscribe link.</li>
        <li>To meet legal, tax and accounting obligations.</li>
      </ul>
      <p>We do not sell your personal information or use it for third-party advertising.</p>

      <h2>Who we share it with</h2>
      <p>Only the services we need to run the store, and only what each one needs:</p>
      <ul>
        {!siteConfig.cod && <li>Razorpay, to process payments.</li>}
        <li>Courier partners, to deliver your order.</li>
        <li>Our hosting, email and order-record providers, which store data on our behalf.</li>
        <li>Authorities, where the law requires it.</li>
      </ul>

      <h2 id="cookies">Cookies and local storage</h2>
      <p>
        We don&apos;t use advertising or tracking cookies. Your browser&apos;s local storage keeps your shopping bag between
        visits{!siteConfig.cod && ", and Razorpay may set cookies needed to process payments securely"}.
      </p>

      <h2>How long we keep it</h2>
      <p>We keep order records for as long as tax and accounting laws require (generally 8 years), then delete them. If you unsubscribe from our newsletter, we keep your address marked as unsubscribed so we don&apos;t email you again; ask us and we&apos;ll delete it.</p>

      <h2>Your rights</h2>
      <p>
        You can ask to see, correct or delete the personal information we hold about you, or withdraw consent where we rely
        on it. Email <a href={`mailto:${contact.email}`}>{contact.email}</a> and we&apos;ll respond within 30 days.
      </p>

      <h2>Changes</h2>
      <p>We may update this policy from time to time. The date at the top shows when it last changed.</p>

      <PolicyContact />
    </PolicyPage>
  );
}
