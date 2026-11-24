import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { promos } from "@/data/home";

type Promo = (typeof promos)[keyof typeof promos];

/**
 * Full-bleed photo banner: headline + copy bottom-left, two CTAs bottom-right (stacked on phones).
 * On desktop it keeps the Figma frame's 1440×703 shape, so the photo is never over-cropped on wide
 * screens. The photo drifts in a slow zoom (off for reduced motion).
 */
export function PromoBanner({ promo, id }: { promo: Promo; id: string }) {
  const [primary, secondary] = promo.ctas;

  return (
    <section aria-labelledby={id} className="relative isolate flex w-full overflow-hidden bg-foreground text-inverse lg:aspect-[1440/703] lg:max-h-[90svh]">
      <Image src={promo.image.src} alt={promo.image.alt} fill sizes="100vw" className="-z-10 object-cover object-top motion-safe:animate-ken-burns" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/85 via-foreground/25 to-transparent lg:from-foreground/60 lg:via-foreground/15" />

      <Container className="flex h-[min(80svh,40rem)] min-h-[30rem] flex-col justify-end pb-10 lg:h-auto lg:min-h-0 lg:pb-[4.5rem]">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id={id} className="type-heading whitespace-pre-line">
              {promo.title}
            </h2>
            <p className="type-body mt-3 max-w-blurb">{promo.body}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={primary.href} variant="light">
              {primary.label}
            </ButtonLink>
            <ButtonLink href={secondary.href} variant="outline">
              {secondary.label}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
