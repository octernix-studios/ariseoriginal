"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/Button";
import { unsubscribe, type NewsletterState } from "@/lib/newsletter";

const initial: NewsletterState = { status: "idle", message: "" };

export function UnsubscribeForm() {
  const id = useSearchParams().get("id") ?? "";
  const [state, action, pending] = useActionState(async (prev: NewsletterState, form: FormData) => {
    const next = await unsubscribe(prev, form);
    if (next.status === "done") toast.success("You're unsubscribed.");
    else toast.error(next.message);
    return next;
  }, initial);

  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {state.status !== "done" && (
        <button type="submit" disabled={pending} className={buttonClass("solid", "disabled:opacity-60")}>
          {pending ? "Unsubscribing…" : "Unsubscribe"}
        </button>
      )}
      <p className="type-body mt-5 empty:hidden">
        {state.message}
      </p>
    </form>
  );
}
