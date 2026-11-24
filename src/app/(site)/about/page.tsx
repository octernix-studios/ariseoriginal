import type { Metadata } from "next";
import Image from "next/image";
import { StatsBar } from "@/components/home/StatsBar";
import { WhyArise } from "@/components/home/WhyArise";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "ARISE makes premium gym wear in India: premium fabric and honest prices. Set your own standard.",
  alternates: { canonical: "/about" },
};

// ⚠️ PLACEHOLDER story copy: the client should confirm or rewrite it in his own words.
export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="Our story" title={"Set your own\nstandard."} intro={`${siteConfig.name} is gym wear for people who train for themselves, not for the logo on their chest.`} />

      <Container className="py-12 lg:py-15">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-15">
          <div className="skeleton relative aspect-[4/5] overflow-hidden">
            <Image src="/images/home/man-training-arise-compression-tank-outdoor-gym.webp" alt="Man training on outdoor parallel bars in a grey ARISE sleeveless compression top" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <Prose>
            <h2>Why we started</h2>
            <p>
              Good training gear in India usually meant a choice: thin basics that lose their shape in a month, or imported
              brands priced for the label. We started {siteConfig.name} to close that gap.
            </p>
            <p>
              Every piece starts with the fabric. Nylon-spandex mesh for compression, heavyweight cotton terry and bio-washed waffle knits, cut
              for the way you actually move: under a barbell, on a run, on the way home.
            </p>
            <h2>What we stand for</h2>
            <ul>
              <li><strong>Fabric first.</strong> The budget goes into the knit, not the marketing.</li>
              <li><strong>Honest prices.</strong> Premium construction without the premium-brand markup.</li>
              <li><strong>Built to last.</strong> Fits that stay true wash after wash.</li>
            </ul>
          </Prose>
        </div>
      </Container>

      <StatsBar />
      {/* Footer and homepage link here as /about#fabric. */}
      <div id="fabric" className="scroll-mt-16">
        <WhyArise showCta={false} />
      </div>

      <Container className="pb-14 text-center lg:pb-20">
        <ButtonLink href="/shop">Shop the collection</ButtonLink>
      </Container>
    </>
  );
}
