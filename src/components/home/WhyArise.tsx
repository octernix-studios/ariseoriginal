import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/cn";
import { whyArise } from "@/data/home";

/** Brand pitch: headline + intro, then the fabric close-up beside four feature cards (dark/light checkerboard). */
/** `showCta={false}` hides the /about#fabric link (used on the About page itself). */
export function WhyArise({ showCta = true }: { showCta?: boolean }) {
  const { image } = whyArise;

  return (
    <section aria-labelledby="why-title" className="py-14 lg:pt-20 lg:pb-15">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader id="why-title" eyebrow={whyArise.eyebrow} title={whyArise.title} />
          <div className="lg:max-w-[24.5rem]">
            <p className="type-body">{whyArise.body}</p>
            {showCta && (
              <ButtonLink href={whyArise.cta.href} variant="link" className="mt-6">
                {whyArise.cta.label}
              </ButtonLink>
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-[4fr_3fr_3fr] lg:grid-rows-2">
          <figure className="relative aspect-[4/3] overflow-hidden sm:col-span-2 lg:col-span-1 lg:row-span-2 lg:aspect-auto">
            <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            <figcaption className="absolute left-2.5 top-2.5">
              <Badge tone="light">{image.caption}</Badge>
            </figcaption>
          </figure>

          {whyArise.features.map((f, i) => {
            const dark = i === 0 || i === 3;
            return (
              <article
                key={f.title}
                className={cn("flex min-h-48 flex-col p-6", dark ? "bg-foreground text-inverse" : "bg-surface")}
              >
                <p className={cn("type-callout", dark ? "text-inverse-subtle" : "text-muted")}>{f.label}</p>
                <h3 className="type-feature mt-auto whitespace-pre-line pt-8">{f.title}</h3>
                <p className={cn("type-small mt-2.5", dark ? "text-inverse-subtle" : "text-muted")}>{f.body}</p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
