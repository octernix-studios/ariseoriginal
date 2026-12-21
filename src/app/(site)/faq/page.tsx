import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { faqGroups } from "@/data/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers on ordering, payment, shipping, returns and sizing at ARISE.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <PageHeader eyebrow="Help" title="FAQ" intro="Ordering, shipping, returns and fit. Can't find your answer? Get in touch." />
      <Container className="py-12 lg:py-15">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-15">
          <nav aria-label="FAQ topics" className="lg:sticky lg:top-24 lg:self-start">
            <ul className="type-ui flex flex-wrap gap-x-6 gap-y-3 lg:flex-col">
              {faqGroups.map((g) => (
                <li key={g.id}>
                  <a href={`#${g.id}`} className="text-muted hover:text-foreground">{g.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-12">
            {faqGroups.map((group) => (
              <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="scroll-mt-24">
                <h2 id={`${group.id}-title`} className="type-feature">{group.title}</h2>
                <div className="mt-4 border-t border-line">
                  {group.items.map((item) => (
                    <details key={item.q} className="group border-b border-line">
                      <summary className="type-ui flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                        {item.q}
                        <Icon name="chevronDown" className="transition-transform group-open:rotate-180" />
                      </summary>
                      <p className="type-body pb-6 text-muted">{item.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}

            <div className="bg-surface p-6 sm:p-8">
              <p className="type-feature">Still need help?</p>
              <p className="type-body mt-2 text-muted">We reply within 24 hours, 7 days a week.</p>
              <ButtonLink href="/contact" className="mt-6">Contact us</ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
