import type { Metadata } from "next";
import { LookbookGrid } from "@/components/product/LookbookGrid";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getLookbook } from "@/data/products";

export const metadata: Metadata = {
  title: "Gallery",
  description: "ARISE gym wear in action: hoodies, henleys and joggers on men and women, in every colour.",
  alternates: { canonical: "/gallery" },
};

// ⚠️ PLACEHOLDER intro copy for the client to approve.
export default function GalleryPage() {
  return (
    <>
      <PageHeader eyebrow="Gallery" title={"Built to\nbe worn hard."} intro="Every ARISE piece, in every colour, on the people it's made for. Tap a photo to shop it." />
      <Container className="py-12 lg:py-15">
        {/* Front views of every colour, men and women; back views stay on the product pages. */}
        <LookbookGrid shots={getLookbook()} />
        <div className="mt-12 text-center">
          <ButtonLink href="/shop">Shop the collection</ButtonLink>
        </div>
      </Container>
    </>
  );
}
