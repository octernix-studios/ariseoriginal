/** Browser side of Razorpay Standard Checkout: loads checkout.js on demand and opens the payment sheet. */

type RazorpaySuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayFailure = { error: { description?: string; reason?: string; metadata?: { payment_id?: string } } };

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpaySuccess) => void;
  config: { display: { hide: { method: string }[]; preferences: { show_default_blocks: boolean } } };
  modal: { ondismiss: () => void };
};

type RazorpayInstance = { open(): void; on(event: "payment.failed", cb: (r: RazorpayFailure) => void): void };

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

/** Not offered for now (user's decision, Dec 2026): customers see UPI, cards and netbanking. */
export const paymentConfig: RazorpayOptions["config"] = {
  display: { hide: [{ method: "wallet" }, { method: "emi" }, { method: "paylater" }], preferences: { show_default_blocks: true } },
};

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
let loading: Promise<boolean> | null = null;

export function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  loading ??= new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      loading = null; // Allow a retry (flaky mobile networks).
      resolve(false);
    };
    document.body.appendChild(script);
  });
  return loading;
}

export type { RazorpayFailure, RazorpayOptions, RazorpaySuccess };
