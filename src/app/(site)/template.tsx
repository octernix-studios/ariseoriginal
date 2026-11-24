import type { ReactNode } from "react";

/**
 * Unlike a layout, a template remounts on every navigation, so each page fades in softly
 * instead of snapping in. The header and footer (in the layout) stay put.
 */
export default function SiteTemplate({ children }: { children: ReactNode }) {
  return <div className="motion-safe:animate-fade-in">{children}</div>;
}
