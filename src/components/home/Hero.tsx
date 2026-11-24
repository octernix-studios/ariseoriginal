import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { hero } from "@/data/home";
import { HeroStage } from "./HeroStage";

/**
 * The big dotted "ARISE": the logo SVG used as a mask over a dot grid (≈2px dots
 * on a 4.6px pitch, as measured from the design). Purely decorative.
 */
function DottedWordmark() {
  return (
    <div
      className="aspect-[747/160] w-full"
      style={{
        backgroundImage: "radial-gradient(circle, var(--color-inverse) 0.9px, transparent 1.4px)",
        backgroundSize: "4.6px 4.6px",
        mask: "url(/brand/arise-wordmark-dark.svg) center / contain no-repeat",
      }}
    />
  );
}

/** Same height on both layers, so the wordmark and the copy share one frame. */
const frame = "h-[min(88svh,46rem)] min-h-[34rem] lg:h-[45.1875rem] lg:min-h-0";

export function Hero() {
  return (
    <HeroStage
      slides={hero.slides}
      wordmark={
        <Container className="pt-8 lg:pt-15">
          <DottedWordmark />
        </Container>
      }
    >
      {/* Phones only: darken the lower half so the copy stays readable over the model. */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/30 to-transparent lg:hidden" />

      <Container className={`relative flex flex-col justify-end pb-10 lg:pb-15 ${frame}`}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="type-hero whitespace-pre-line">{hero.title}</h1>
            <p className="type-body mt-5 max-w-blurb lg:mt-6">{hero.body}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={hero.ctas[0].href} variant="light">
              {hero.ctas[0].label}
            </ButtonLink>
            <ButtonLink href={hero.ctas[1].href} variant="outline">
              {hero.ctas[1].label}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </HeroStage>
  );
}
