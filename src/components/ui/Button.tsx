import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Button styles from the design. Every CTA is uppercase Onest SemiBold with a trailing arrow.
 * - solid:    dark fill (on light sections)
 * - light:    white fill (on photos and dark sections)
 * - outline:  dark fill with a hairline border (secondary CTA on photos)
 * - link:     underlined text link ("Feel the difference", "Follow on Instagram")
 */
const variants = {
  solid: "h-12 px-7 bg-foreground text-inverse hover:bg-foreground/85",
  light: "h-12 px-7 bg-surface text-foreground hover:bg-background",
  outline: "h-12 px-7 bg-foreground text-inverse border border-inverse/15 hover:bg-foreground/85",
  link: "pb-2 border-b border-current hover:opacity-70",
} as const;

export type ButtonVariant = keyof typeof variants;

export const buttonClass = (variant: ButtonVariant = "solid", className?: string) =>
  cn(
    "type-button inline-flex items-center justify-center gap-3 whitespace-nowrap transition-colors",
    variants[variant],
    className,
  );

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

export function ButtonLink({ variant, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
      <Icon name="arrowRight" />
    </Link>
  );
}
