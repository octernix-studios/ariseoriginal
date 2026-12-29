"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { unsubscribe, type NewsletterState } from "@/lib/newsletter";

const initial: NewsletterState = { status: "idle", message: "" };

export function UnsubscribeForm() {
  const id = useSearchParams().get("id") ?? "";
  const [state, action, pending] = useActionState(unsubscribe, initial);

  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {state.status !== "done" && (
        <button type="submit" disabled={pending} className={buttonClass("solid", "disabled:opacity-60")}>
          {pending ? "Unsubscribing…" : "Unsubscribe"}
        </button>
      )}
      <p aria-live="polite" className="type-body mt-5 empty:hidden">
        {state.message}
      </p>
    </form>
  );
}
