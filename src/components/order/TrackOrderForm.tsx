"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startTransition, useActionState } from "react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/site";
import { trackOrder, type TrackState, type TrackedOrder } from "@/lib/track-order";

const { policy, contact } = siteConfig;

const STEPS: { label: string; icon: IconName; text: string }[] = [
  { label: "Order confirmed", icon: "check", text: siteConfig.cod ? "Your order is in and we've emailed your order number." : "Your payment is in and we've emailed your order number." },
  { label: "Packed", icon: "box", text: `Packed and dispatched within ${policy.dispatchDays}.` },
  { label: "Shipped", icon: "truck", text: "The courier and tracking link show up on this page." },
  { label: "Delivered", icon: "home", text: `Usually ${policy.deliveryDays} after dispatch within India.` },
];

/** Order lookup. `?order=` (from the confirmation email) fills in the order number. */
export function TrackOrderForm() {
  const orderNo = useSearchParams().get("order") ?? "";
  const [state, action, pending] = useActionState(async (prev: TrackState, form: FormData) => {
    const next = await trackOrder(prev, form);
    if (next.order) toast.success(`Order ${next.order.orderNo} found.`, { id: "form" });
    else if (next.error) toast.error(next.error, { id: "form" });
    return next;
  }, {});

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
      <form
        // Not `action`: React would empty the fields after every try.
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          startTransition(() => action(form));
        }}
        className="flex flex-col bg-surface p-5 sm:p-8"
      >
        <div className="space-y-4">
          <Field name="order" label="Order number" errorText="Enter your order number, like AR-7K3QF9XW." defaultValue={orderNo} placeholder="AR-7K3QF9XW" autoComplete="off" autoCapitalize="characters" maxLength={20} required />
          <Field name="phone" label="Mobile number" errorText="Enter the 10-digit mobile number you ordered with." type="tel" inputMode="tel" autoComplete="tel-national" pattern="(\D*\d){10,}\D*" maxLength={16} required />
        </div>
        <button type="submit" disabled={pending} className={buttonClass("solid", "mt-6 w-full disabled:opacity-60")}>
          {pending ? "Checking…" : "Track order"}
          {!pending && <Icon name="arrowRight" />}
        </button>
        <p className="type-small mt-4 text-accent empty:hidden">{state.error}</p>

        <div className="type-small mt-auto pt-8 text-muted">
          <p className="border-t border-line pt-5">
            Your order number starts with AR- and is in your confirmation email. Can&apos;t find it? Check your spam folder or email{" "}
            <a href={`mailto:${contact.email}`} className="text-foreground underline underline-offset-4">
              {contact.email}
            </a>
            .
          </p>
        </div>
      </form>

      <div aria-live="polite">{state.order ? <Result order={state.order} /> : <WhatHappensNext />}</div>
    </div>
  );
}

/** Fills the space beside the form until an order is found. */
function WhatHappensNext() {
  return (
    <section aria-labelledby="next-title" className="h-full bg-foreground p-5 text-inverse sm:p-8">
      <h2 id="next-title" className="type-feature">What happens after you order</h2>
      <ol className="mt-8">
        {STEPS.map((step, i) => (
          <li key={step.label} className="relative flex gap-5 pb-8 last:pb-0">
            {i < STEPS.length - 1 && <span aria-hidden className="absolute top-11 bottom-0 left-[1.375rem] w-px bg-inverse-line" />}
            <span className="grid size-11 shrink-0 place-items-center border border-inverse-line">
              <Icon name={step.icon} />
            </span>
            <div>
              <h3 className="type-title">{step.label}</h3>
              <p className="type-small mt-1.5 text-inverse-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="type-small mt-8 border-t border-inverse-line pt-5 text-inverse-muted">
        More in our{" "}
        <Link href="/shipping-policy" className="text-inverse underline underline-offset-4">
          Shipping policy
        </Link>{" "}
        and{" "}
        <Link href="/refund-policy" className="text-inverse underline underline-offset-4">
          Refund policy
        </Link>
        .
      </p>
    </section>
  );
}

function Result({ order }: { order: TrackedOrder }) {
  return (
    <section aria-labelledby="order-title" className="h-full bg-surface p-5 sm:p-8">
      <h2 id="order-title" className="type-feature">{order.orderNo}</h2>
      <p className="type-small mt-1 text-muted">Placed {order.date}</p>

      {order.notice ? (
        <p className="type-body mt-6 border-l-[3px] border-foreground pl-4">{order.notice}</p>
      ) : (
        <ol className="mt-8">
          {STEPS.map((step, i) => {
            const done = i <= order.step;
            return (
              <li key={step.label} aria-current={i === order.step ? "step" : undefined} className="relative flex items-center gap-5 pb-6 last:pb-0">
                {i < STEPS.length - 1 && <span aria-hidden className={cn("absolute top-11 bottom-0 left-[1.375rem] w-px", i < order.step ? "bg-foreground" : "bg-line")} />}
                <span className={cn("grid size-11 shrink-0 place-items-center border", done ? "border-foreground bg-foreground text-inverse" : "border-line text-subtle")}>
                  <Icon name={step.icon} />
                </span>
                <span className={cn("type-ui", !done && "text-subtle", i === order.step && "font-semibold")}>
                  {step.label}
                  <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
                </span>
              </li>
            );
          })}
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
