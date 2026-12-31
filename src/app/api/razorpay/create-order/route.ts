import { toPaise } from "@/data/products";
import type { CreateOrderResponse } from "@/lib/checkout";
import { newOrderNo } from "@/lib/order-number";
import { hasEnv, requireEnv } from "@/lib/server/env";
import { addressLine, buildOrder, toNotes } from "@/lib/server/order";
import { appendOrder } from "@/lib/server/orders-sheet";
import { rateLimit } from "@/lib/server/rate-limit";
import { createOrder } from "@/lib/server/razorpay";
import { siteConfig } from "@/lib/site";

const reply = (body: CreateOrderResponse, status = 200) => Response.json(body, { status });

// Generous, because phones on one mobile network can share an IP.
const isTooFast = rateLimit(20);

/**
 * Step 1 of checkout: price the bag from the catalog (never from the browser), check stock,
 * create a Razorpay order carrying the full order in its notes, and log it in the sheet
 * as "Payment pending" before the payment window opens.
 */
export async function POST(request: Request) {
  if (!siteConfig.checkoutEnabled || siteConfig.cod || !hasEnv("RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET")) {
    return reply({ ok: false, error: "Online checkout isn't open yet. Please check back soon." }, 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return reply({ ok: false, error: "Invalid request." }, 400);
  }

  const result = buildOrder(body);
  if (!result.ok) return reply({ ok: false, error: result.error }, 400);

  if (await isTooFast()) return reply({ ok: false, error: "Too many tries. Please wait a few minutes." }, 429);

  const { order } = result;
  const orderNo = newOrderNo();
  try {
    const rzp = await createOrder({ amount: toPaise(order.total), receipt: orderNo, notes: toNotes(order, orderNo) });

    // A sheet outage must not block a sale: the webhook adds the row if it's missing.
    await appendOrder({
      orderNo,
      razorpayOrderId: rzp.id,
      status: "Payment pending",
      customer: { ...order.customer, address: addressLine(order.customer) },
      lines: order.lines,
      amount: order.total,
    }).catch((error) => console.error(error));

    return reply({ ok: true, orderNo, orderId: rzp.id, amount: rzp.amount, currency: "INR", keyId: requireEnv("RAZORPAY_KEY_ID") });
  } catch (error) {
    console.error(error);
    return reply({ ok: false, error: "We couldn't start the payment. Please try again in a minute." }, 502);
  }
}
