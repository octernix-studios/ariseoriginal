"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { parseOrderNo } from "@/lib/order-number";

/** Shows the order number and Razorpay payment id from the URL, so customers can track and quote them. */
export function PaymentReference() {
  const params = useSearchParams();
  const orderNo = parseOrderNo(params.get("order") ?? "");
  const payment = params.get("payment");

  return (
    <div className="type-small mt-6 space-y-1 text-muted">
      {orderNo && (
        <p>
          Order number: <span className="text-foreground">{orderNo}</span>.{" "}
          <Link href={`/track-order?order=${orderNo}`} className="text-foreground underline underline-offset-4">
            Track it
          </Link>
        </p>
      )}
      {payment && /^pay_[A-Za-z0-9]+$/.test(payment) && (
        <p>
          Payment reference: <span className="text-foreground">{payment}</span>
        </p>
      )}
    </div>
  );
}
