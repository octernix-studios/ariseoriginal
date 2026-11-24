import { SunLoader } from "@/components/ui/SunLoader";

/** Shown between pages while the next one loads. The header and footer stay in place. */
export default function Loading() {
  return (
    <div className="grid min-h-[60svh] place-items-center motion-safe:animate-loader-in">
      <SunLoader label="Loading" />
    </div>
  );
}
