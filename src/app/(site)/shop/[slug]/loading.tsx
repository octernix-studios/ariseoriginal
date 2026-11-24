import { Container } from "@/components/ui/Container";
import { SunLoader } from "@/components/ui/SunLoader";

const bar = "skeleton relative overflow-hidden";

/**
 * Product page placeholder: the same shape as the real page (gallery, name, price, pickers),
 * so the swap to real content doesn't jump. The sun turns over the gallery.
 */
export default function ProductLoading() {
  return (
    <Container className="pt-4 pb-14 motion-safe:animate-loader-in lg:pt-8 lg:pb-20">
      <div className={`${bar} h-4 w-48`} />
      <div className="mt-4 grid gap-8 lg:mt-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-15">
        <div className={`${bar} grid aspect-[63/78] place-items-center`}>
          <SunLoader label="Loading product" className="relative text-subtle" />
        </div>
        <div className="space-y-4">
          <div className={`${bar} h-6 w-28`} />
          <div className={`${bar} h-10 w-3/4`} />
          <div className={`${bar} h-5 w-40`} />
          <div className="flex gap-3 pt-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`${bar} size-10 rounded-full`} />
            ))}
          </div>
          <div className="grid grid-cols-4 gap-2 pt-6">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`${bar} h-12`} />
            ))}
          </div>
          <div className={`${bar} mt-6 h-12`} />
        </div>
      </div>
    </Container>
  );
}
