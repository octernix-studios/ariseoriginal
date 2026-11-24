import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { community } from "@/data/home";
import { siteConfig } from "@/lib/site";

const instagram = siteConfig.social.instagram;
const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

/** "Seen in the wild": Instagram tiles. Swipeable on phones, 5-up on desktop. */
export function Community() {
  return (
    <section id="community" aria-labelledby="community-title" className="scroll-mt-20 py-14 lg:py-15">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader id="community-title" eyebrow={instagram.handle} title="Seen in the wild" />
          <ButtonLink href={instagram.url} variant="link" {...newTab}>
            Follow on Instagram
          </ButtonLink>
        </div>

        <ul className="no-scrollbar -mx-4 mt-8 grid snap-x snap-mandatory auto-cols-[60%] grid-flow-col gap-3 overflow-x-auto scroll-px-4 px-4 sm:mx-0 sm:auto-cols-[35%] sm:px-0 lg:mt-10 lg:grid-flow-row lg:grid-cols-5 lg:gap-4">
          {community.images.map((img) => (
            <li key={img.src} className="snap-start">
              <a href={instagram.url} {...newTab} className="skeleton group relative block aspect-[252/289] overflow-hidden">
                <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 20vw, 60vw" className="object-cover transition-[scale,filter] duration-700 ease-out group-hover:brightness-90 motion-safe:group-hover:scale-[1.04]" />
                <span className="sr-only">(opens Instagram in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
