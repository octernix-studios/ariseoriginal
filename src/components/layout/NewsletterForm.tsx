"use client";

import Link from "next/link";
import { useActionState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { subscribe, type NewsletterState } from "@/lib/newsletter";

const initial: NewsletterState = { status: "idle", message: "" };

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribe, initial);

  return (
    <form action={action} className="w-full lg:max-w-intro">
      <div className="flex bg-surface p-1.5 sm:p-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Enter your email address"
          aria-describedby="newsletter-note"
          className="type-body min-w-0 flex-1 bg-transparent px-3 text-foreground outline-none placeholder:text-muted sm:px-6"
        />
        {/* Spam trap: hidden from people and screen readers. */}
        <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button type="submit" disabled={pending} className={buttonClass("solid", "type-button-sm h-11 px-4 disabled:opacity-60 sm:px-7")}>
          {pending ? "Joining…" : "Subscribe"}
          {!pending && <Icon name="arrowRight" />}
        </button>
      </div>
      <p id="newsletter-note" aria-live="polite" className="type-body mt-5 text-inverse-muted">
        {state.message || (
          <>
            By subscribing you agree to our{" "}
            <Link href="/privacy-policy" className="underline-offset-4 hover:underline">
              Privacy Policy
            </Link>
            . Unsubscribe anytime.
          </>
        )}
      </p>
    </form>
  );
}
