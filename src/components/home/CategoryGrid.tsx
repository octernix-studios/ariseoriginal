import Image from "next/image";
import Link from "next/link";
import { ImagePlaceholder } from "@/components/product/ImagePlaceholder";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { categoryCards } from "@/data/home";
import { getProductsByCategory } from "@/data/products";

/** "Shop by category": swipeable row on phones, 4-up grid on desktop. Style counts come from the catalog. */
export function CategoryGrid() {
  return (
    <section id="categories" aria-labelledby="categories-title" className="scroll-mt-14 bg-surface py-14 lg:scroll-mt-[4.25rem] lg:py-15">
      <Container>
        <SectionHeader id="categories-title" eyebrow="Four essentials" title="Shop by category" align="center" />

        <ul className="no-scrollbar -mx-4 mt-8 grid snap-x snap-mandatory auto-cols-[72%] grid-flow-col gap-3 overflow-x-auto scroll-px-4 px-4 sm:mx-0 sm:auto-cols-[calc((100%-1.25rem)/2)] sm:gap-5 sm:px-0 lg:mt-10 lg:grid-flow-row lg:grid-cols-4">
          {categoryCards.map((card) => {
            const count = getProductsByCategory(card.category).length;
            return (
              <li key={card.category} className="snap-start">
                <Link href={`/shop?category=${card.category}`} className="skeleton group relative block aspect-[63/100] overflow-hidden [@media(hover:none)]:active:opacity-80">
                  {card.image ? (
                    <Image src={card.image} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 72vw" className="hover-zoom object-cover object-top" />
                  ) : (
                    // Bottom padding centres the wordmark in the area above the text box.
                    <ImagePlaceholder name={card.title} className="pb-[50%]" />
                  )}
                  <div className="absolute inset-x-1.5 bottom-1.5 bg-surface p-4 sm:p-5">
                    <h3 className="type-title">{card.title}</h3>
                    <p className="type-small mt-1 text-muted">{card.blurb}</p>
                    <p className="type-count mt-4 flex items-center justify-between border-t border-line-soft pt-4">
                      {count} {count === 1 ? "style" : "styles"}
                      <Icon name="arrowRight" className="transition-transform duration-(--dur-base) ease-(--ease-out) [@media(hover:hover)]:group-hover:translate-x-1.5" />
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 text-center">
          <ButtonLink href="/shop">Shop all</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
