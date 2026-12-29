import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Splash } from "@/components/layout/Splash";
import { Toaster } from "@/components/ui/Toaster";

/**
 * Storefront shell (header + footer) for every page in the (site) group.
 * Every storefront page, including the homepage at "/", lives in this group. 
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Splash />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <Toaster />
    </>
  );
}
