"use client";

import Link from "next/link";
import { useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { mainNav } from "@/lib/navigation";

const MENU_ID = "mobile-menu";

/**
 * Full-screen phone menu built on the native Popover API: open/close, Esc,
 * focus return and top-layer stacking come from the browser. The only JS is
 * closing the menu after a link is tapped (client-side navigation keeps it open).
 */
export function MobileMenu() {
  const menuRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <button type="button" popoverTarget={MENU_ID} aria-label="Open menu" className="-ml-2 p-2 lg:hidden">
        <Icon name="menu" className="size-6" />
      </button>

      <div
        id={MENU_ID}
        ref={menuRef}
        popover="auto"
        className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-background p-0 text-foreground"
      >
        <div className="flex h-14 items-center px-4 sm:px-6">
          <button
            type="button"
            popoverTarget={MENU_ID}
            popoverTargetAction="hide"
            aria-label="Close menu"
            className="-ml-2 p-2"
          >
            <Icon name="close" className="size-6" />
          </button>
        </div>
        <nav
          aria-label="Main"
          className="px-4 pt-6 sm:px-6"
          onClick={(e) => (e.target as HTMLElement).closest("a") && menuRef.current?.hidePopover()}
        >
          <ul className="space-y-5">
            {mainNav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="type-heading">
                  {link.label}
                </Link>
                {link.children && (
                  <ul className="mt-3 space-y-2 border-l border-line pl-4">
                    {link.children.map((child) => (
                      <li key={child.href + child.label}>
                        <Link href={child.href} className="type-ui text-muted">
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <Link href="/shop" className="type-ui mt-10 flex items-center gap-2 text-muted">
            <Icon name="search" /> Search
          </Link>
        </nav>
      </div>
    </>
  );
}
