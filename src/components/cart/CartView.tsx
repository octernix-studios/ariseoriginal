"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { formatPrice, getImages, toPaise } from "@/data/products";
import { ImagePlaceholder } from "@/components/product/ImagePlaceholder";
import { cart, priceCart, useCart, type PricedLine } from "@/lib/cart";
import { customerFields, type CreateOrderResponse, type Customer, type PlaceCodOrderResponse } from "@/lib/checkout";
import { cn } from "@/lib/cn";
import { loadRazorpay, paymentConfig } from "@/lib/razorpay-checkout";
import { siteConfig } from "@/lib/site";

type Status = { kind: "idle" | "working" | "error" | "info"; message?: string };

const contactLine = `Contact us at ${siteConfig.contact.email} or on Instagram (${siteConfig.social.instagram.handle}).`;

function QtyStepper({ line }: { line: PricedLine }) {
  const set = (qty: number) => cart.setQty(line, qty);
  const btn = "grid size-10 place-items-center transition-colors hover:bg-background disabled:text-subtle disabled:hover:bg-transparent";
  return (
    <div className="flex items-center border border-line">
      <button type="button" className={btn} onClick={() => set(line.qty - 1)} aria-label={`Remove one ${line.product.name}`}>
        <Icon name="minus" className="size-4" />
      </button>
      <span className="type-ui w-8 text-center" aria-live="polite">
        <span className="sr-only">Quantity </span>
        {line.qty}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => set(line.qty + 1)}
        disabled={line.qty >= line.maxQty}
        aria-label={`Add one ${line.product.name}`}
      >
        <Icon name="plus" className="size-4" />
      </button>
    </div>
  );
}

export function CartView() {
  const router = useRouter();
  const { lines, count, subtotal, shipping, total } = priceCart(useCart());
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const working = status.kind === "working";
  // Reused when the customer closes the payment window and tries again, so one order is one sheet row.
  const lastOrder = useRef<{ request: string; order: Extract<CreateOrderResponse, { ok: true }> } | null>(null);

  // The same id is sent when an unchanged COD order is retried, so it can't be placed twice.
  const codTry = useRef<{ request: string; requestId: string } | null>(null);

  // Blocks a second click that lands before the button is disabled.
  const opening = useRef(false);

  if (count === 0) {
    return (
      <div className="py-10 text-center">
        <p className="type-feature">Your bag is empty</p>
        <p className="type-body mt-3 text-muted">Find something worth training in.</p>
        <ButtonLink href="/shop" className="mt-8">Shop all</ButtonLink>
      </div>
    );
  }

  async function checkout(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (opening.current) return;
    opening.current = true;
    const customer = Object.fromEntries(new FormData(e.currentTarget)) as Customer;
    setStatus({ kind: "working" });
    // Stays under the button too, because the toast disappears.
    const fail = (message: string) => {
      setStatus({ kind: "error", message });
      toast.error(message);
    };

    try {
      const request = JSON.stringify({ items: lines.map(({ productId, colour, size, qty }) => ({ productId, colour, size, qty })), customer });

      if (siteConfig.cod) {
        if (codTry.current?.request !== request) codTry.current = { request, requestId: crypto.randomUUID() };
        const res = await fetch("/api/cod/place-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...JSON.parse(request), total, requestId: codTry.current.requestId }),
        });
        const placed = (await res.json()) as PlaceCodOrderResponse;
        if (!placed.ok) return fail(placed.error);
        cart.clear();
        router.push(`/checkout/success?order=${placed.orderNo}`);
        return;
      }

      if (lastOrder.current?.request !== request) {
        const res = await fetch("/api/razorpay/create-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: request });
        const created = (await res.json()) as CreateOrderResponse;
        if (created.ok && created.amount !== toPaise(total)) {
          // This tab was open while a price changed.
          return fail("A price in your bag has changed. Refresh the page to see the new total.");
        }
        if (!created.ok) return fail(created.error);
        lastOrder.current = { request, order: created };
      }
      const { order } = lastOrder.current;

      if (!(await loadRazorpay()) || !window.Razorpay) {
        return fail("The payment window didn't load. Check your connection and try again.");
      }

      // Set once a payment attempt has an outcome, so closing the window isn't called a cancellation.
      let attempted = false;
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: siteConfig.name,
        description: `${count} ${count === 1 ? "item" : "items"}`,
        prefill: { name: customer.name, email: customer.email, contact: customer.phone.replace(/\D/g, "").slice(-10) },
        theme: { color: getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim() },
        handler: async (payment) => {
          attempted = true;
          setStatus({ kind: "working", message: "Confirming your payment…" });
          try {
            const verify = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payment),
            });
            if (!verify.ok) throw new Error("verify failed");
            cart.clear();
            router.push(`/checkout/success?order=${order.orderNo}&payment=${encodeURIComponent(payment.razorpay_payment_id)}`);
          } catch {
            // Money may have moved: don't ask them to pay again. The webhook still records the order.
            setStatus({
              kind: "info",
              message: `We received a response from the bank but couldn't confirm it here. Please don't pay again. If money was debited, your order is safe. ${contactLine} Order: ${order.orderNo}. Payment id: ${payment.razorpay_payment_id}.`,
            });
          }
        },
        config: paymentConfig,
        modal: {
          ondismiss: () => {
            if (attempted) return;
            const message = "Payment cancelled. Your bag is saved, so you can try again.";
            setStatus({ kind: "info", message });
            toast.info(message);
          },
        },
      });
      // No toast here: the payment window is still open and would cover it.
      rzp.on("payment.failed", (r) => {
        attempted = true;
        setStatus({
          kind: "error",
          message: `Payment failed${r.error.description ? `: ${r.error.description}` : ""}. Try again or use another method. If any money was debited, your bank will return it.`,
        });
      });
      rzp.open();
    } catch {
      fail("Something went wrong. Check your connection and try again.");
    } finally {
      opening.current = false;
    }
  }

  const toFree = siteConfig.freeShippingOver - subtotal;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-15">
      <section aria-label="Items in your bag">
        <ul className="divide-y divide-line border-y border-line">
          {lines.map((line) => {
            const image = getImages(line.product, line.colour)[0];
            return (
            <li key={`${line.productId}-${line.colour}-${line.size}`} className="flex gap-4 py-5">
              <Link href={`/shop/${line.product.slug}`} className="skeleton relative aspect-[63/78] w-24 shrink-0 overflow-hidden sm:w-28">
                {image ? (
                  <Image src={image.src} alt={image.alt} fill sizes="112px" className="object-cover" />
                ) : (
                  <ImagePlaceholder name={line.product.name} className="[&>span]:hidden" />
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <h2 className="type-title">
                    <Link href={`/shop/${line.product.slug}`}>{line.product.name}</Link>
                  </h2>
                  <p className="type-price shrink-0">{formatPrice(line.lineTotal)}</p>
                </div>
                <p className="type-small mt-1 text-muted">
                  {line.colour} · Size {line.size}
                </p>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <QtyStepper line={line} />
                  <button type="button" onClick={() => cart.remove(line)} className="type-small text-muted underline underline-offset-4 hover:text-foreground">
                    Remove
                  </button>
                </div>
              </div>
            </li>
            );
          })}
        </ul>
        <p className="type-small mt-4 text-muted">
          {toFree > 0
            ? `Add ${formatPrice(toFree)} more for free shipping.`
            : "Your order ships free."}
        </p>
      </section>

      <section aria-labelledby="checkout-title" className="bg-surface p-5 sm:p-8 lg:sticky lg:top-32 lg:self-start">
        <h2 id="checkout-title" className="type-feature">Order summary</h2>
        <dl className="type-ui mt-6 space-y-3">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal ({count} {count === 1 ? "item" : "items"})</dt>
            <dd className="type-price">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Shipping</dt>
            <dd className="type-price">{shipping ? formatPrice(shipping) : "Free"}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-4">
            <dt className="type-button">Total</dt>
            <dd className="type-price font-semibold">{formatPrice(total)}</dd>
          </div>
        </dl>
        <p className="type-caption mt-2 text-muted">Inclusive of all taxes</p>

        {siteConfig.checkoutEnabled ? (
          <form onSubmit={checkout} className="mt-8">
            <fieldset disabled={working} className="grid grid-cols-2 gap-4">
              <legend className="type-eyebrow mb-4 text-muted">Shipping details</legend>
              {customerFields.map((f) => (
                <Field
                  key={f.name}
                  name={f.name}
                  label={f.label}
                  errorText={f.errorText}
                  type={f.type ?? "text"}
                  inputMode={f.inputMode}
                  autoComplete={f.autoComplete}
                  pattern={f.pattern}
                  maxLength={f.maxLength}
                  required
                  className={cn(f.wide || f.name === "email" ? "col-span-2" : "col-span-2 sm:col-span-1")}
                />
              ))}
            </fieldset>

            <button type="submit" disabled={working} className={buttonClass("solid", "mt-6 w-full disabled:opacity-60")}>
              {working
                ? status.message ?? (siteConfig.cod ? "Placing your order…" : "Opening payment…")
                : siteConfig.cod ? "Place order" : `Pay ${formatPrice(total)}`}
              {!working && <Icon name="arrowRight" />}
            </button>
            <p role="status" className={cn("type-small mt-4", status.kind === "error" ? "text-accent" : "text-muted")}>
              {status.kind === "error" || status.kind === "info"
                ? status.message
                : siteConfig.cod
                  ? `Cash on delivery: pay ${formatPrice(total)} when your order arrives.`
                  : "Secure payment by Razorpay: UPI, cards and netbanking."}
            </p>
          </form>
        ) : (
          <div className="mt-8">
            <p aria-disabled className={buttonClass("solid", "w-full cursor-not-allowed opacity-60")}>Coming soon</p>
            <p className="type-small mt-4 text-muted">Online checkout opens soon. Your bag is saved until then.</p>
          </div>
        )}
      </section>
    </div>
  );
}
