import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { footerNav, legalNav, type NavLink } from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import { NewsletterForm } from "./NewsletterForm";

const external = (link: NavLink) =>
  link.external ? { target: "_blank", rel: "noopener noreferrer" } : {};

export function SiteFooter() {
  return (
    <footer className="bg-foreground text-inverse">
      <Container className="pt-14 lg:pt-[4.25rem]">
        {/* Newsletter */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="type-eyebrow">The Rise List</p>
            <h2 className="type-heading mt-2 whitespace-pre-line">{"First to the\nnext drop."}</h2>
          </div>
          <NewsletterForm />
        </div>

        {/* Brand + link columns */}
        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-inverse-line pt-12 lg:mt-[4.5rem] lg:grid-cols-[1.35fr_1fr_1fr_0.65fr] lg:pt-[4.25rem]">
          <div className="col-span-2 lg:col-span-1">
            <Logo className="h-8 w-auto" />
            <p className="type-body mt-6 max-w-[17rem]">Premium athletic wear at honest prices. Built to rise.</p>
          </div>
          {footerNav.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="type-eyebrow">{group.title}</h2>
              <ul className="type-ui mt-6 space-y-3.5 text-inverse-muted">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="hover:text-inverse" {...external(link)}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Legal bar */}
        <div className="type-ui mt-14 flex flex-col gap-4 border-t border-inverse-line py-8 text-inverse-subtle sm:flex-row sm:items-center sm:justify-between lg:mt-[4.25rem]">
          {/* Static year: pages are prerendered, so a runtime date would only reflect the build. */}
          <p>© 2026 {siteConfig.searchName}. All rights reserved.</p>
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {legalNav.map((link, i) => (
              <li key={link.label} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden>•</span>}
                <Link href={link.href} className="hover:text-inverse">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
