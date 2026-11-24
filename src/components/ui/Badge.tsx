import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  dark: "bg-foreground text-inverse", // NEW, BEST SELLER
  accent: "bg-accent text-inverse", // 30% OFF
  light: "bg-surface text-foreground", // image captions
} as const;

export function Badge({ tone = "dark", className, children }: {
  tone?: keyof typeof tones;
  className?: string;
  children: ReactNode;
}) {
  return <span className={cn("type-badge inline-block px-2 py-0.5", tones[tone], className)}>{children}</span>;
}
