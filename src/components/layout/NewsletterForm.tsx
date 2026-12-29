"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { subscribe, type NewsletterState } from "@/lib/newsletter";
import { useFieldError } from "@/lib/use-field-error";

const initial: NewsletterState = { status: "idle", message: "" };

export function NewsletterForm() {
  const [state, action, pending] = useActionState(async (prev: NewsletterState, form: FormData) => {
    const next = await subscribe(prev, form);
    if (next.status === "done") toast.success(next.message);
    else toast.error(next.message);
    return next;
  }, initial);
  const { error, inputProps } = useFieldError("Enter a valid email, like name@example.com.");

  return (
    <form
      // Not `action`: React would empty the field even when the sign-up fails.
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        startTransition(() => action(form));
      }}
      className="w-full lg:max-w-intro"
    >
      <div className="flex bg-surface p-1.5 sm:p-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          key={state.status === "done" ? "done" : "open"}
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Enter your email address"
          aria-describedby="newsletter-note"
          className="type-body min-w-0 flex-1 bg-transparent px-3 text-foreground outline-none placeholder:text-muted sm:px-6"
          {...inputProps}
        />
        {/* Spam trap: hidden from people and screen readers. */}
        <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button type="submit" disabled={pending} className={buttonClass("solid", "type-button-sm h-11 px-4 disabled:opacity-60 sm:px-7")}>
          {pending ? "Joining…" : "Subscribe"}
          {!pending && <Icon name="arrowRight" />}
        </button>
      </div>
      <p id="newsletter-note" className="type-body mt-5 text-inverse-muted">
        {error || state.message || (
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
