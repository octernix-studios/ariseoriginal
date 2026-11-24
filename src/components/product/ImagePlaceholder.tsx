import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";

/** Stand-in for a product with no photos yet: dark tile, wordmark and "Launching soon". Fills its parent. */
export function ImagePlaceholder({ name, className }: { name: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`${name}: photos launching soon`}
      className={cn("absolute inset-0 flex flex-col items-center justify-center gap-4 bg-foreground text-inverse", className)}
    >
      <Logo title={null} className="h-auto w-1/2 max-w-48" />
      <span className="type-eyebrow text-inverse-muted">Launching soon</span>
    </div>
  );
}
