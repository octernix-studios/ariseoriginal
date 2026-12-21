import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site";
import { Container } from "./Container";
import { PageHeader } from "./PageHeader";
import { Prose } from "./Prose";

/**
 * Shell for the legal pages Razorpay requires (terms, privacy, refunds, shipping).
 * ⚠️ All policy text is a PLACEHOLDER draft for the client to approve. It is not legal advice.
 */
export function PolicyPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <PageHeader eyebrow="Policies" title={title} intro={intro}>
        <p className="type-caption mt-4 text-subtle">Last updated {siteConfig.policy.lastUpdated}</p>
      </PageHeader>
      <Container className="py-12 lg:py-15">
        <Prose>{children}</Prose>
      </Container>
    </>
  );
}

/** Contact block every policy ends with (Razorpay checks for visible contact details). */
export function PolicyContact() {
  const { contact } = siteConfig;
  return (
    <>
      <h2>Contact us</h2>
      <p>
        {contact.legalName}
        <br />
        {contact.address && (
          <>
            {contact.address}
            <br />
          </>
        )}
        Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
        <br />
        Phone: {contact.phone} (support {contact.hours})
      </p>
    </>
  );
}
