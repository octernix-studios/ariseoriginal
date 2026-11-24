"use client";

import { useSearchParams } from "next/navigation";

/** Shows the Razorpay payment id from the URL, so customers can quote it. */
export function PaymentReference() {
  const payment = useSearchParams().get("payment");
  if (!payment || !/^pay_[A-Za-z0-9]+$/.test(payment)) return null;
  return (
    <p className="type-small mt-4 text-muted">
      Payment reference: <span className="text-foreground">{payment}</span>
    </p>
  );
}
