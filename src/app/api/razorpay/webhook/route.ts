import { sendCustomerEmail, sendStoreEmail } from "@/lib/server/email";
import { itemsFromNotes } from "@/lib/server/order";
import { appendOrder, findByRazorpayOrder, setPayment } from "@/lib/server/orders-sheet";
import { fetchOrder, notesOf, verifyWebhookSignature } from "@/lib/server/razorpay";

/**
 * Razorpay webhook: the source of truth for payments.
 * Subscribe to `payment.captured` and `payment.failed` in the Razorpay dashboard
 * (Settings → Webhooks) with URL https://www.ariseoriginal.com/api/razorpay/webhook.
 *
 * It updates the "Payment pending" row that checkout added, or adds the row if that write failed.
 * Safe to receive twice or out of order: a paid order is never changed or emailed again.
 * A non-2xx reply makes Razorpay retry, so we only send one when the sheet write fails
 * (the one step that must happen).
 */
type PaymentEntity = {
  id: string;
  order_id: string | null;
  amount: number;
  email?: string;
  contact?: string;
  notes?: Record<string, string> | [];
};

const HANDLED = new Set(["payment.captured", "payment.failed"]);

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

  const event = JSON.parse(raw) as { event: string; payload: { payment?: { entity: PaymentEntity } } };
  const payment = event.payload.payment?.entity;
  // Payments without an order (e.g. payment links) don't come from this site.
  if (!HANDLED.has(event.event) || !payment?.order_id) return new Response("Ignored");

  try {
    const status = event.event === "payment.captured" ? "Paid" : "Failed";
    const existing = await findByRazorpayOrder(payment.order_id);
    if (existing?.row["Payment status"] === "Paid") return new Response("Already paid");

    // The full order (items, address) lives in the Razorpay order's notes.
    const rzpOrder = await fetchOrder(payment.order_id).catch(() => null);
    const notes = notesOf(rzpOrder) ?? (Array.isArray(payment.notes) ? undefined : payment.notes) ?? {};
    const order = {
      orderNo: notes.order_no ?? existing?.row["Order no"] ?? payment.order_id,
      paymentId: payment.id,
      amount: payment.amount / 100,
      name: notes.name ?? existing?.row.Name ?? "",
      phone: notes.phone ?? payment.contact ?? "",
      email: notes.email ?? payment.email ?? "",
      address: notes.address ?? existing?.row.Address ?? "",
      items: itemsFromNotes(notes),
    };

    if (existing) await setPayment(existing.rowNumber, status, payment.id);
    else await appendOrder({ ...order, razorpayOrderId: payment.order_id, status, customer: order, lines: order.items });

    if (status === "Paid") {
      // The sheet is updated, so an email failure is logged, not retried.
      const sent = await Promise.allSettled([sendStoreEmail(order), order.email ? sendCustomerEmail(order) : undefined]);
      for (const r of sent) if (r.status === "rejected") console.error(r.reason);
    }

    return new Response("OK");
  } catch (error) {
    console.error(error);
    return new Response("Failed to record order", { status: 500 });
  }
}
