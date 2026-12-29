import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { mainNav } from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import { getSaleProducts } from "@/data/products";
import { BagLink } from "./BagLink";
import { MobileMenu } from "./MobileMenu";
import { SaleBanner } from "./SaleBanner";

/**
 * Sticky site header: nav left, logo centred, utilities right (desktop).
 * On phones: menu button, logo, search + bag.
 * "Account" from the design is left out: customer accounts are out of scope.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line-header bg-background">
      {getSaleProducts().length > 0 && <SaleBanner />}
      <Container className="grid h-14 grid-cols-[1fr_auto_1fr] items-center lg:h-[4.25rem]">
        <div>
          <MobileMenu />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="type-ui flex items-center gap-8">
              {mainNav.map((link) =>
                link.children ? (
                  // Full header height, so the panel opens right at the header's bottom line and the
                  // pointer never leaves the item on the way down. Opens on hover and on keyboard focus.
                  <li key={link.href} className="group relative flex h-[4.25rem] items-center">
                    <Link href={link.href} className="flex items-center gap-1 hover:text-muted">
                      {link.label}
                      <Icon name="chevronDown" className="size-4 transition-transform duration-(--dur-fast) group-hover:rotate-180 group-focus-within:rotate-180" />
                    </Link>
                    <ul className="invisible absolute top-full left-0 -mt-px min-w-48 translate-y-1 border border-line-header bg-background py-2 opacity-0 transition duration-(--dur-fast) ease-(--ease-out) group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                      {link.children.map((child) => (
                        <li key={child.href + child.label}>
                          <Link href={child.href} className="block px-5 py-2.5 hover:bg-surface">
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-muted">
                      {link.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>
        </div>

        <Link href="/" aria-label="ARISE home">
          <Logo title={null} className="h-6 w-auto lg:h-7" />
        </Link>

        <div className="type-ui flex justify-end gap-1 lg:gap-7">
          <Link href="/shop" aria-label="Search" className="flex items-center gap-2 p-2 hover:text-muted lg:p-0">
            <Icon name="search" />
            <span className="hidden lg:inline">Search</span>
          </Link>
          {/* The bag only shows once online checkout is switched on (see siteConfig.checkoutEnabled). */}
          {siteConfig.checkoutEnabled && <BagLink />}
        </div>
      </Container>
    </header>
  );
}
