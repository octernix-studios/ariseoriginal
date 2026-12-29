import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact ARISE about orders, sizing, returns and tracking. Email, phone or Instagram DM.",
  alternates: { canonical: "/contact" },
};

const { contact, social } = siteConfig;

const channels: { icon: IconName; label: string; value: string; href: string; external?: boolean }[] = [
  { icon: "instagram", label: "Instagram DM (fastest)", value: social.instagram.handle, href: social.instagram.dmUrl, external: true },
  { icon: "mail", label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  { icon: "phone", label: "Phone / WhatsApp", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Help"
        title="Contact us"
        intro="Order questions, sizing help, returns or tracking: reach us any way below. Include your order or payment id if you have one."
      />
      <Container className="py-12 lg:py-15">
        <ul className="grid gap-3 md:grid-cols-3">
          {channels.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="flex h-full flex-col bg-surface p-6 transition-colors hover:bg-foreground hover:text-inverse sm:p-8"
              >
                <Icon name={c.icon} className="size-6" />
                <span className="type-eyebrow mt-8 opacity-70">{c.label}</span>
                <span className="type-feature mt-2 wrap-anywhere normal-case">{c.value}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-12 grid gap-10 border-t border-line pt-12 md:grid-cols-2">
          <section aria-labelledby="hours-title">
            <h2 id="hours-title" className="type-eyebrow text-muted">Support hours</h2>
            <p className="type-body mt-3">{contact.hours}. Message or email us any time and we&apos;ll get back to you within 24 hours.</p>
          </section>
          <section aria-labelledby="business-title">
            <h2 id="business-title" className="type-eyebrow text-muted">Business details</h2>
            <address className="type-body mt-3 not-italic">
              {contact.legalName}
              {contact.address && (
                <>
                  <br />
                  {contact.address}
                </>
              )}
            </address>
          </section>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/faq" className={buttonClass("solid")}>Read the FAQ <Icon name="arrowRight" /></Link>
          <Link href="/refund-policy" className={buttonClass("link")}>Returns &amp; refunds</Link>
        </div>
      </Container>
    </>
  );
}
