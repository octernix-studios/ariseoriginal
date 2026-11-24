import type { SVGProps } from "react";
import { siteConfig } from "@/lib/site";
import { WORDMARK_PATH } from "./logo-path";

type LogoProps = Omit<SVGProps<SVGSVGElement>, "viewBox" | "children"> & {
  /** Accessible name. Pass `null` when a nearby element already names the link. */
  title?: string | null;
};

/**
 * ARISE wordmark. Inherits its colour from `currentColor`, so use a text
 * colour utility: `text-foreground` on light surfaces, `text-inverse` on dark ones.
 * Size it with a height class (e.g. `h-6 w-auto`); the aspect ratio is fixed.
 */
export function Logo({ title = siteConfig.name, ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 747 160"
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title ?? undefined}
      focusable="false"
      {...props}
    >
      <path d={WORDMARK_PATH} />
    </svg>
  );
}
