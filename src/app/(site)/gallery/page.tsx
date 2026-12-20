import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "Gallery",
  description: "ARISE gym wear in action: hoodies, henleys and joggers on men and women, in every colour.",
  alternates: { canonical: "/gallery" },
};

// The front-view model photos of every colour (men, then women), each linking to its product.
// Back views stay on the product pages. Products without photos yet are skipped.
const shots = products.flatMap((p) =>
  p.colours.flatMap((c) =>
    c.images
      .filter((img) => img.src.endsWith("-front.webp"))
      .map((img) => ({ ...img, href: `/shop/${p.slug}`, caption: `${p.name} · ${c.name}` })),
  ),
);

// ⚠️ PLACEHOLDER intro copy for the client to approve.
export default function GalleryPage() {
  return (
    <>
      <PageHeader eyebrow="Gallery" title={"Built to\nbe worn hard."} intro="Every ARISE piece, in every colour, on the people it's made for. Tap a photo to shop it." />
      <Container className="py-12 lg:py-15">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {shots.map((shot) => (
            <li key={shot.src}>
              <Link href={shot.href} className="group block">
                <div className="skeleton relative aspect-[1031/1280] overflow-hidden">
                  <Image src={shot.src} alt={shot.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="hover-zoom object-cover" />
                </div>
                <p className="type-small mt-2 text-muted transition-colors duration-(--dur-fast) group-hover:text-foreground">{shot.caption}</p>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-12 text-center">
          <ButtonLink href="/shop">Shop the collection</ButtonLink>
        </div>
      </Container>
    </>
  );
}
