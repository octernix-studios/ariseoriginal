import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn } from "@/lib/cn";
import { testimonials } from "@/data/testimonials";

// Noindexed and left out of menus and the sitemap until the quotes are real (see data/testimonials.ts).
export const metadata: Metadata = {
  title: "Testimonials",
  robots: { index: false, follow: false },
};

export default function TestimonialsPage() {
  return (
    <>
      <PageHeader eyebrow="Testimonials" title={"Worn by the\nones who show up."} intro="What people say after training in ARISE." />
      <Container className="py-12 lg:py-15">
        <ul className="grid gap-3 sm:grid-cols-2">
          {testimonials.map((t, i) => {
            const dark = i % 4 === 0 || i % 4 === 3;
            return (
              <li key={i}>
                <figure className={cn("flex h-full flex-col p-6 sm:p-8", dark ? "bg-foreground text-inverse" : "bg-surface")}>
                  <p className={cn("type-callout", dark ? "text-inverse-subtle" : "text-muted")}>{t.product}</p>
                  <blockquote className="type-feature mt-8 normal-case">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className={cn("type-small mt-6", dark ? "text-inverse-subtle" : "text-muted")}>
                    {t.name}, {t.city}
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
        <div className="mt-12 text-center">
          <ButtonLink href="/shop">Shop the collection</ButtonLink>
        </div>
      </Container>
    </>
  );
}
