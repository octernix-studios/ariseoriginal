import Image from "next/image";
import Link from "next/link";
import type { getLookbook } from "@/data/products";

/** Photo grid with a caption under each shot; every photo opens its product. 2 → 3 → 4 columns. */
export function LookbookGrid({ shots }: { shots: ReturnType<typeof getLookbook> }) {
  return (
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
  );
}
