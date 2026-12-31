"use server";

import { parseOrderNo } from "./order-number";
import { findForTracking } from "./server/orders-sheet";
import { rateLimit } from "./server/rate-limit";

export type TrackedOrder = {
  orderNo: string;
  date: string;
  /** Position in the timeline: 0 paid (or placed, for COD), 1 packed, 2 shipped, 3 delivered. */
  step: number;
  /** Set when the order isn't on the normal path (payment not received, cancelled, returned). */
  notice?: string;
  items: string[];
  courier: string;
  trackingUrl?: string;
};

export type TrackState = { error?: string; order?: TrackedOrder };

const isTooFast = rateLimit(30);

const STEPS = ["paid", "packed", "shipped", "delivered"];

/** Only real web links become clickable: the sheet cell is free text. */
function webLink(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Track order: needs the order number and the phone it was placed with, and never returns
 * personal details. A wrong phone gets the same answer as an unknown order.
 */
export async function trackOrder(_prev: TrackState, form: FormData): Promise<TrackState> {
  const orderNo = parseOrderNo(String(form.get("order") ?? ""));
  const phone = String(form.get("phone") ?? "").replace(/\D/g, "").slice(-10);
  if (!orderNo) return { error: "Enter the order number from your confirmation email, like AR-7K3QF9XW." };
  if (phone.length !== 10) return { error: "Enter the 10-digit mobile number you ordered with." };

  if (await isTooFast()) return { error: "Too many tries. Please wait a few minutes." };

  let row;
  try {
    row = await findForTracking(orderNo, phone);
  } catch (error) {
    console.error(error);
    return { error: "We couldn't check your order just now. Please try again in a minute." };
  }
  if (!row) return { error: "We couldn't find that order. Check the order number and mobile number." };

  const shipping = row["Shipping status"].trim();
  const payment = row["Payment status"].trim();
  const unpaid = !payment || payment === "Payment pending" || payment === "Failed";
  const step = STEPS.indexOf(shipping.toLowerCase());
  const sizes = row["Size / colour"].split("\n");

  return {
    order: {
      orderNo,
      date: row.Date,
      step: Math.max(step, 0),
      // Anything else typed in the payment cell (e.g. "Refunded") is shown as it is.
      notice: unpaid
        ? "We haven't received a payment for this order. If money was debited, contact us and we'll check."
        : payment !== "Paid" && payment.toUpperCase() !== "COD"
          ? payment
          : shipping && step === -1
            ? shipping
            : undefined,
      items: row.Items.split("\n").map((item, i) => (sizes[i] ? `${item} (${sizes[i]})` : item)),
      courier: row.Courier.trim(),
      trackingUrl: webLink(row["Tracking link"]),
    },
  };
}
