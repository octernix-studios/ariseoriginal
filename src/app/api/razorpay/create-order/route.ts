import { toPaise } from "@/data/products";
import type { CreateOrderResponse } from "@/lib/checkout";
import { hasEnv, requireEnv } from "@/lib/server/env";
import { buildOrder, toNotes } from "@/lib/server/order";
import { createOrder } from "@/lib/server/razorpay";
import { siteConfig } from "@/lib/site";

const reply = (body: CreateOrderResponse, status = 200) => Response.json(body, { status });

/**
 * Step 1 of checkout: price the bag from the catalog (never from the browser),
 * check stock, and create a Razorpay order carrying the full order in its notes.
 */
export async function POST(request: Request) {
  if (!siteConfig.checkoutEnabled || !hasEnv("RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET")) {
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

  try {
    const order = await createOrder({
      amount: toPaise(result.order.total),
      receipt: `arise_${Date.now()}`,
      notes: toNotes(result.order),
    });
    return reply({ ok: true, orderId: order.id, amount: order.amount, currency: "INR", keyId: requireEnv("RAZORPAY_KEY_ID") });
  } catch (error) {
    console.error(error);
    return reply({ ok: false, error: "We couldn't start the payment. Please try again in a minute." }, 502);
  }
}
