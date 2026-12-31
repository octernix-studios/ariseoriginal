import { after } from "next/server";
import type { PlaceCodOrderResponse } from "@/lib/checkout";
import { newOrderNo } from "@/lib/order-number";
import { sendCustomerEmail, sendStoreEmail, type OrderEmail } from "@/lib/server/email";
import { hasEnv } from "@/lib/server/env";
import { addressLine, buildOrder } from "@/lib/server/order";
import { appendOrder, findByRazorpayOrder } from "@/lib/server/orders-sheet";
import { rateLimit } from "@/lib/server/rate-limit";
import { siteConfig } from "@/lib/site";

const reply = (body: PlaceCodOrderResponse, status = 200) => Response.json(body, { status });

// Generous, because phones on one mobile network can share an IP.
const isTooFast = rateLimit(20);

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/**
 * Cash on delivery: price the bag from the catalog (never from the browser), check stock and add
 * the order to the sheet. The sheet is the only record of a COD order, so unlike the Razorpay
 * route, a failed write fails the order.
 */
export async function POST(request: Request) {
  if (!siteConfig.checkoutEnabled || !siteConfig.cod || !hasEnv("GOOGLE_SERVICE_ACCOUNT_JSON", "GOOGLE_SHEET_ID")) {
    return reply({ ok: false, error: "Online checkout isn't open yet. Please check back soon." }, 503);
  }

  let body: { requestId?: unknown; total?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return reply({ ok: false, error: "Invalid request." }, 400);
  }

  const requestId = String(body?.requestId ?? "");
  if (!UUID.test(requestId)) return reply({ ok: false, error: "Invalid request." }, 400);

  const result = buildOrder(body);
  if (!result.ok) return reply({ ok: false, error: result.error }, 400);
  const { order } = result;
  if (body?.total !== order.total) {
    // The tab was open while a price changed.
    return reply({ ok: false, error: "A price in your bag has changed. Refresh the page to see the new total." }, 409);
  }

  if (await isTooFast()) return reply({ ok: false, error: "Too many tries. Please wait a few minutes." }, 429);

  // Kept in the "Razorpay order id" column, so a retry after a lost reply finds the first row
  // instead of adding (and shipping) the order twice.
  const reference = `COD-${requestId.toLowerCase()}`;
  let orderNo: string;
  try {
    const existing = await findByRazorpayOrder(reference);
    orderNo = existing?.row["Order no"] || newOrderNo();
    if (!existing) {
      await appendOrder({
        orderNo,
        razorpayOrderId: reference,
        status: "COD",
        customer: { ...order.customer, address: addressLine(order.customer) },
        lines: order.lines,
        amount: order.total,
      });
    }
  } catch (error) {
    console.error(error);
    return reply({ ok: false, error: "We couldn't place your order. Please try again in a minute." }, 502);
  }

  const { name, phone, email } = order.customer;
  const message: OrderEmail = {
    orderNo,
    cod: true,
    paymentId: "",
    amount: order.total,
    name,
    phone,
    email,
    address: addressLine(order.customer),
    items: order.lines.map((l) => ({ name: l.name, colour: l.colour, size: l.size, qty: String(l.qty) })),
  };
  // The order is already safe in the sheet, so a failed email is only logged.
  after(async () => {
    const sent = await Promise.allSettled([sendStoreEmail(message), sendCustomerEmail(message)]);
    sent.forEach((r) => r.status === "rejected" && console.error(r.reason));
  });

  return reply({ ok: true, orderNo });
}
