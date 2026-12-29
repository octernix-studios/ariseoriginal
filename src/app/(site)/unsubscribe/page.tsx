import type { Metadata } from "next";
import { Suspense } from "react";
import { UnsubscribeForm } from "@/components/newsletter/UnsubscribeForm";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Unsubscribe",
  description: "Stop receiving the ARISE newsletter.",
  robots: { index: false, follow: false },
};

export default function UnsubscribePage() {
  return (
    <>
      <PageHeader eyebrow="The Rise List" title="Unsubscribe" intro="Stop getting our newsletter. You'll still get emails about orders you place." />
      <Container className="py-12 lg:py-15">
        <Suspense>
          <UnsubscribeForm />
        </Suspense>
      </Container>
    </>
  );
}
