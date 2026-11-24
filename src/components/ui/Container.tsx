import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Page gutter + max width, used by every section on the site. Both come from global tokens
 * in globals.css: `--container-page` (1440px, the Figma frame) and `--gutter`
 * (16px phones, 24px tablets, 60px desktop). Change them there, not here.
 */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-page px-(--gutter)", className)} {...props} />;
}
