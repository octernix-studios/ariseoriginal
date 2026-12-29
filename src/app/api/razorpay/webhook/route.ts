import { EmailRetryError, sendCustomerEmail, sendStoreEmail } from "@/lib/server/email";
import { itemsFromNotes } from "@/lib/server/order";
import { appendOrder, findByRazorpayOrder, setPayment } from "@/lib/server/orders-sheet";
import { fetchOrder, notesOf, verifyWebhookSignature } from "@/lib/server/razorpay";

/**
 * Razorpay webhook: the source of truth for payments.
 * Subscribe to `payment.captured` and `payment.failed` in the Razorpay dashboard
 * (Settings → Webhooks) with URL https://www.ariseoriginal.com/api/razorpay/webhook.
 *
 * It updates the "Payment pending" row that checkout added, or adds the row if that write failed.
 * Razorpay may send a message twice, at the same time or out of order. A settled order is never
 * changed again, and Resend drops repeat emails by their key.
 *
 * A non-2xx reply makes Razorpay send the message again (for up to 24 hours). We ask for that when
 * the order can't be looked up or recorded, or when the emails hit a temporary problem.
 */
type PaymentEntity = { id: string; order_id: string | null; amount: number };
type WebhookEvent = { event: string; created_at?: number; payload?: { payment?: { entity: PaymentEntity } } };

const HANDLED = new Set(["payment.captured", "payment.failed"]);

/** Statuses the webhook may change. "Paid", or anything the client typed (e.g. "Refunded"), stays. */
const OPEN = new Set(["", "Payment pending", "Failed"]);

/** After this, a failed email is only logged: Razorpay switches off a webhook that fails for 24 hours. */
const EMAIL_RETRY_SECONDS = 12 * 3600;

/** Messages about the same order wait for each other, so two copies can't both add a row. */
const queue = new Map<string, Promise<unknown>>();

function oneAtATime<T>(key: string, task: () => Promise<T>): Promise<T> {
  const run = (queue.get(key) ?? Promise.resolve()).catch(() => {}).then(task);
  queue.set(key, run);
  const done = () => void (queue.get(key) === run && queue.delete(key));
  run.then(done, done);
  return run;
}

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  try {
    if (!signature || !verifyWebhookSignature(raw, signature)) {
      return new Response("Invalid signature", { status: 400 });
    }
  } catch (error) {
    console.error(error); // Missing RAZORPAY_WEBHOOK_SECRET.
    return new Response("Not configured", { status: 500 });
  }

  try {
    const event = JSON.parse(raw) as WebhookEvent;
    const payment = event.payload?.payment?.entity;
    if (!HANDLED.has(event.event) || !payment?.order_id) return new Response("Ignored");
    const orderId = payment.order_id;
    return await oneAtATime(orderId, () => record(event, payment, orderId));
  } catch (error) {
    console.error(error);
    return new Response("Failed to record order", { status: 500 });
  }
}

async function record(event: WebhookEvent, payment: PaymentEntity, orderId: string) {
  // The full order (items, address) lives in the Razorpay order's notes.
  const rzpOrder = await fetchOrder(orderId);
  const notes = notesOf(rzpOrder);
  // Payment links and other Razorpay products have orders too, but not our order number.
  if (!notes?.order_no) return new Response("Not a site order");

  const paid = event.event === "payment.captured";
  // An earlier failed try, arriving after the customer paid on a second one.
  if (!paid && rzpOrder.status === "paid") return new Response("Already paid");

  const existing = await findByRazorpayOrder(orderId);
  const order = {
    orderNo: notes.order_no,
    paymentId: payment.id,
    amount: payment.amount / 100,
    name: notes.name ?? "",
    phone: notes.phone ?? "",
    email: notes.email ?? "",
    address: notes.address ?? "",
    items: itemsFromNotes(notes),
  };

  const status = paid ? "Paid" : "Failed";
  if (!existing) await appendOrder({ ...order, razorpayOrderId: orderId, status, customer: order, lines: order.items });
  else if (OPEN.has(existing.row["Payment status"].trim())) await setPayment(existing.rowNumber, status, payment.id);
  // A repeat of the payment we recorded carries on, in case its emails didn't go out the first time.
  else if (existing.row["Payment status"] !== "Paid" || existing.row["Razorpay payment id"] !== payment.id) return new Response("Already settled");

  if (!paid) return new Response("OK");

  const age = Date.now() / 1000 - (event.created_at ?? 0);
  // Resend remembers keys for 24 hours, so an older repeat could email the customer twice.
  if (existing?.row["Payment status"] === "Paid" && age > EMAIL_RETRY_SECONDS) return new Response("Already paid");

  const sent = await Promise.allSettled([sendStoreEmail(order), order.email ? sendCustomerEmail(order) : undefined]);
  const errors = sent.flatMap((r) => (r.status === "rejected" ? [r.reason] : []));
  errors.forEach((error) => console.error(error));
  if (age < EMAIL_RETRY_SECONDS && errors.some((e) => e instanceof EmailRetryError)) {
    return new Response("Order recorded, emails will be retried", { status: 503 });
  }
  return new Response("OK");
}
