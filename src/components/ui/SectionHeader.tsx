import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  /** Element id of the heading, for `aria-labelledby` on the section. */
  id?: string;
  align?: "left" | "center";
  /** Inline extras after the title (e.g. the sale countdown). */
  children?: ReactNode;
  className?: string;
};

/** Eyebrow + section heading, used by every homepage section. "\n" in `title` breaks the line. */
export function SectionHeader({ eyebrow, title, id, align = "left", children, className }: SectionHeaderProps) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      <p className="type-eyebrow">{eyebrow}</p>
      <div className={cn("mt-2 flex flex-wrap items-center gap-x-6 gap-y-3", align === "center" && "justify-center")}>
        <h2 id={id} className="type-heading whitespace-pre-line">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
