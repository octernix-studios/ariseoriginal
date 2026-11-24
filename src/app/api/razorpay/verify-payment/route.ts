import { verifyPaymentSignature } from "@/lib/server/razorpay";

/**
 * Step 2 of checkout: the browser reports a successful payment and we check
 * Razorpay's signature, so the success page is only shown for real payments.
 * Recording the order is the webhook's job: customers often close the tab first.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const orderId = String(body.razorpay_order_id ?? "");
    const paymentId = String(body.razorpay_payment_id ?? "");
    const signature = String(body.razorpay_signature ?? "");

    if (!orderId || !paymentId || !signature || !verifyPaymentSignature(orderId, paymentId, signature)) {
      return Response.json({ ok: false }, { status: 400 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false }, { status: 400 });
  }
}
