import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentReference } from "@/components/cart/PaymentReference";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Order placed",
  robots: { index: false, follow: false },
};

export default function CheckoutSuccessPage() {
  return (
    <Container className="max-w-intro py-20 text-center lg:py-28">
      <p className="type-eyebrow text-muted">{siteConfig.cod ? "Cash on delivery" : "Payment received"}</p>
      <h1 className="type-hero mt-3">Order placed</h1>
      <p className="type-body mt-6 text-muted">
        Thanks for choosing {siteConfig.name}. We&apos;re packing your order and will ship it in{" "}
        {siteConfig.policy.dispatchDays}.{siteConfig.cod && " Pay in cash when it arrives. Save your order number to track it."} Questions? Email {siteConfig.contact.email} or message us on Instagram.
      </p>
      <Suspense>
        <PaymentReference />
      </Suspense>
      <ButtonLink href="/shop" className="mt-10">Keep shopping</ButtonLink>
    </Container>
  );
}
