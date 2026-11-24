import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Long-form text (policies, about copy). Styles plain h2/h3/p/ul/a children with
 * the design's type styles, so page files stay plain JSX.
 */
export function Prose({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "type-body max-w-prose-text text-foreground",
        "[&_h2]:type-feature [&_h2]:mt-12 [&_h2]:mb-4 [&_h2:first-child]:mt-0 [&_h2]:scroll-mt-24",
        "[&_h3]:type-title [&_h3]:mt-8 [&_h3]:mb-3",
        "[&_p]:mt-4 [&_p]:text-muted [&_li]:text-muted",
        "[&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5",
        "[&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_strong]:font-semibold [&_strong]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}
