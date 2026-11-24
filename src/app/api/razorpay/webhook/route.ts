import { formatPrice } from "@/data/products";
import { sendOrderEmail } from "@/lib/server/email";
import { appendOrderRow, hasPayment } from "@/lib/server/google-sheets";
import { itemsFromNotes } from "@/lib/server/order";
import { fetchOrder, notesOf, verifyWebhookSignature } from "@/lib/server/razorpay";

/**
 * Razorpay webhook: the source of truth for orders.
 * Subscribe to `payment.captured` and `payment.failed` in the Razorpay dashboard
 * (Settings → Webhooks) with URL https://www.ariseoriginal.com/api/razorpay/webhook.
 *
 * Idempotent: Razorpay retries deliveries, so a payment id already in the sheet is skipped.
 * Returning a non-2xx status makes Razorpay retry, so we only do that when the sheet
 * write fails (the one step that must happen).
 */
type PaymentEntity = {
  id: string;
  order_id: string | null;
  amount: number;
  status: string;
  email?: string;
  contact?: string;
  error_description?: string | null;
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
  if (!HANDLED.has(event.event) || !payment) return new Response("Ignored");

  try {
    if (await hasPayment(payment.id)) return new Response("Duplicate");

    // The full order (items, address) lives in the Razorpay order's notes.
    const order = payment.order_id ? await fetchOrder(payment.order_id).catch(() => null) : null;
    const notes = notesOf(order) ?? (Array.isArray(payment.notes) ? undefined : payment.notes) ?? {};
    const items = itemsFromNotes(notes);
    const captured = event.event === "payment.captured";

    const row = {
      timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      razorpay_order_id: payment.order_id ?? "",
      razorpay_payment_id: payment.id,
      status: captured ? "paid" : `failed${payment.error_description ? `: ${payment.error_description}` : ""}`,
      name: notes.name ?? "",
      phone: notes.phone ?? payment.contact ?? "",
      email: notes.email ?? payment.email ?? "",
      address: notes.address ?? "",
      items: items.map((i) => `${i.name} × ${i.qty}`).join("\n"),
      "size/colour": items.map((i) => `${i.colour} / ${i.size}`).join("\n"),
      amount: formatPrice(payment.amount / 100),
      "shipping status": "",
    };
    await appendOrderRow(row);

    if (captured) {
      // The row is saved, so an email failure is logged rather than retried (a retry would be deduped anyway).
      await sendOrderEmail(`New ARISE order: ${row.amount} from ${row.name || "a customer"}`, [
        ["Amount", row.amount],
        ["Name", row.name],
        ["Phone", row.phone],
        ["Email", row.email],
        ["Address", row.address],
        ["Items", items.map((i) => `${i.name} (${i.colour}, ${i.size}) × ${i.qty}`).join("\n")],
        ["Payment id", payment.id],
        ["Order id", row.razorpay_order_id],
      ]).catch((error) => console.error(error));
    }

    return new Response("OK");
  } catch (error) {
    console.error(error);
    return new Response("Failed to record order", { status: 500 });
  }
}
