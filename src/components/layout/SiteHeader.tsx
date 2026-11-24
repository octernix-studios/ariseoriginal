import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { mainNav } from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import { BagLink } from "./BagLink";
import { MobileMenu } from "./MobileMenu";

/**
 * Sticky site header: nav left, logo centred, utilities right (desktop).
 * On phones: menu button, logo, search + bag.
 * "Account" from the design is left out: customer accounts are out of scope.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line-header bg-background">
      <Container className="grid h-14 grid-cols-[1fr_auto_1fr] items-center lg:h-[4.25rem]">
        <div>
          <MobileMenu />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="type-ui flex gap-8">
              {mainNav.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-muted">
                    {link.label}
                  </Link>
                </li>
              ))}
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
