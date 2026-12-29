"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { trackOrder, type TrackedOrder } from "@/lib/track-order";

const STEPS = ["Order confirmed", "Packed", "Shipped", "Delivered"];

/** Order lookup. `?order=` (from the confirmation email) fills in the order number. */
export function TrackOrderForm() {
  const orderNo = useSearchParams().get("order") ?? "";
  const [state, action, pending] = useActionState(trackOrder, {});

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-15">
      <form action={action} className="h-max bg-surface p-5 sm:p-8">
        <div className="space-y-4">
          {/* React clears the form after submitting, so the found order number goes back in. */}
          <Field key={state.order?.orderNo} name="order" label="Order number" defaultValue={state.order?.orderNo ?? orderNo} placeholder="AR-7K3QF9XW" autoComplete="off" autoCapitalize="characters" maxLength={20} required />
          <Field name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} required />
        </div>
        <button type="submit" disabled={pending} className={buttonClass("solid", "mt-6 w-full disabled:opacity-60")}>
          {pending ? "Checking…" : "Track order"}
          {!pending && <Icon name="arrowRight" />}
        </button>
        <p role="alert" className="type-small mt-4 text-accent empty:hidden">
          {state.error}
        </p>
      </form>

      <div aria-live="polite">{state.order && <Result order={state.order} />}</div>
    </div>
  );
}

function Result({ order }: { order: TrackedOrder }) {
  return (
    <section aria-labelledby="order-title">
      <h2 id="order-title" className="type-feature">{order.orderNo}</h2>
      <p className="type-small mt-1 text-muted">Placed {order.date}</p>

      {order.notice ? (
        <p className="type-body mt-6 border-l-[3px] border-foreground pl-4">{order.notice}</p>
      ) : (
        <ol className="mt-6">
          {STEPS.map((label, i) => (
            <li
              key={label}
              aria-current={i === order.step ? "step" : undefined}
              className={cn("type-ui flex items-center gap-4 border-l-[3px] py-3 pl-4", i <= order.step ? "border-foreground" : "border-line text-subtle", i === order.step && "font-semibold")}
            >
              {label}
              <span className="sr-only">{i <= order.step ? "(done)" : "(not yet)"}</span>
            </li>
          ))}
        </ol>
      )}

      {(order.courier || order.trackingUrl) && (
        <p className="type-body mt-6">
          {order.courier && <>Courier: {order.courier}. </>}
          {order.trackingUrl && (
            <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              Follow the parcel
            </a>
          )}
        </p>
      )}

      <ul className="type-small mt-6 space-y-1 border-t border-line pt-4 text-muted">
        {order.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
