import type { Metadata } from "next";
import { CollectionView } from "@/components/shop/CollectionView";
import { collections } from "@/data/collections";

const collection = collections.men;

export const metadata: Metadata = {
  title: collection.seoTitle,
  description: collection.description,
  alternates: { canonical: collection.href },
  openGraph: { title: collection.seoTitle, description: collection.description, url: collection.href },
};

export default function ForHimPage() {
  return <CollectionView collection={collection} />;
}
