import { createHmac, timingSafeEqual } from "node:crypto";
import { requireEnv } from "./env";

/**
 * Minimal Razorpay client over the REST API (no SDK needed).
 * Docs: https://razorpay.com/docs/api/orders/ and /docs/payments/server-integration/
 */
const API = "https://api.razorpay.com/v1";
const TIMEOUT_MS = 10_000;

export type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
  notes: Record<string, string> | [];
};

function authHeader() {
  const credentials = `${requireEnv("RAZORPAY_KEY_ID")}:${requireEnv("RAZORPAY_KEY_SECRET")}`;
  return `Basic ${Buffer.from(credentials).toString("base64")}`;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: authHeader(), "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    // Log Razorpay's error text; never send it to the browser.
    throw new Error(`Razorpay ${init?.method ?? "GET"} ${path} failed: ${res.status} ${await res.text()}`);
  }
  return res.json() as Promise<T>;
}

/** Amount in paise. */
export const createOrder = (input: { amount: number; receipt: string; notes: Record<string, string> }) =>
  call<RazorpayOrder>("/orders", {
    method: "POST",
    body: JSON.stringify({ ...input, currency: "INR" }),
  });

export const fetchOrder = (orderId: string) => call<RazorpayOrder>(`/orders/${encodeURIComponent(orderId)}`);

/** Razorpay returns `notes: []` when an order has none. */
export const notesOf = (order: RazorpayOrder | null) =>
  order && !Array.isArray(order.notes) ? order.notes : undefined;

function safeEqualHex(expected: string, received: string) {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Checkout callback: HMAC-SHA256 of "order_id|payment_id" with the key secret. */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const expected = createHmac("sha256", requireEnv("RAZORPAY_KEY_SECRET")).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/** Webhook: HMAC-SHA256 of the raw request body with the webhook secret. */
export function verifyWebhookSignature(rawBody: string, signature: string) {
  const expected = createHmac("sha256", requireEnv("RAZORPAY_WEBHOOK_SECRET")).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
