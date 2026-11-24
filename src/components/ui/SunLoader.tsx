import { cn } from "@/lib/cn";

/**
 * The ARISE sun mark, turning and pulsing. The PNG is used as a mask, so the sun takes the
 * current text colour (`text-foreground` on light, `text-inverse` on dark).
 * Pass `label` when it's the only sign that something is loading; omit it when decorative.
 */
export function SunLoader({ label, className }: { label?: string; className?: string }) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-block size-12 bg-current mask-[url(/brand/arise-sun-mark.png)] mask-contain mask-center mask-no-repeat motion-safe:animate-sun",
        className,
      )}
    />
  );
}
