import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrderForm } from "@/components/order/TrackOrderForm";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of your ARISE order with your order number and mobile number.",
  alternates: { canonical: "/track-order" },
};

export default function TrackOrderPage() {
  return (
    <>
      <PageHeader
        eyebrow="Help"
        title="Track your order"
        intro={`Enter your order number and the mobile number you ordered with. Need help? Email ${siteConfig.contact.email}.`}
      />
      <Container className="py-12 lg:py-15">
        <Suspense>
          <TrackOrderForm />
        </Suspense>
      </Container>
    </>
  );
}
