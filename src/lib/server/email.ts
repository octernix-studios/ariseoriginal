import { formatPrice } from "@/data/products";
import { siteConfig } from "@/lib/site";
import { requireEnv } from "./env";
import type { NoteItem } from "./order";

/**
 * Emails via Resend's REST API: order emails to the store and the customer, and the newsletter welcome.
 * RESEND_FROM must be on a domain verified in Resend. Until then Resend's test
 * sender (onboarding@resend.dev) only delivers to the Resend account's own email.
 */
export type OrderEmail = {
  orderNo: string;
  /** Cash on delivery: nothing has been paid yet, and paymentId is empty. */
  cod?: boolean;
  paymentId: string;
  /** Rupees. */
  amount: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  items: NoteItem[];
};

type Email = { to: string[]; replyTo?: string[]; subject: string; intro: string; rows: [label: string, value: string][]; link?: { href: string; label: string }; unsubscribeId?: string };

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Falls back to the public store address, so a missing setting never loses an order email. */
const storeInbox = () => (process.env.NOTIFY_EMAIL || siteConfig.contact.email).split(",").map((e) => e.trim()).filter(Boolean);

const TIMEOUT_MS = 8_000;

/** Resend was down, busy or over its daily allowance: worth trying again later. */
export class EmailRetryError extends Error {}

/** `key` stops Resend from sending the same email twice if a webhook is retried. */
async function send(email: Email, key: string) {
  const rows = email.rows.filter(([, value]) => value);
  const query = `unsubscribe?id=${email.unsubscribeId}`;
  const unsubscribe = email.unsubscribeId && `${siteConfig.url}/${query}`;
  const html = `<div style="max-width:560px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111">
<p style="margin:0 0 24px;font-size:20px;font-weight:bold;letter-spacing:4px">${siteConfig.name}</p>
<p style="margin:0 0 24px;white-space:pre-line">${escape(email.intro)}</p>
<table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">${rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 16px 10px 0;border-top:1px solid #ddd;color:#606060;vertical-align:top;white-space:nowrap">${escape(label)}</td><td style="padding:10px 0;border-top:1px solid #ddd;white-space:pre-line">${escape(value)}</td></tr>`,
    )
    .join("")}</table>${
    email.link
      ? `<p style="margin:28px 0 0"><a href="${escape(email.link.href)}" style="display:inline-block;padding:14px 24px;background:#111;color:#fff;text-decoration:none;font-weight:bold">${escape(email.link.label)}</a></p>`
      : ""
  }${
    unsubscribe
      ? `<p style="margin:32px 0 0;font-size:13px;color:#606060">You're getting this because this address joined our newsletter. <a href="${escape(unsubscribe)}" style="color:#606060">Unsubscribe</a></p>`
      : ""
  }</div>`;
  const text = [email.intro, rows.map(([k, v]) => `${k}: ${v}`).join("\n"), email.link && `${email.link.label}: ${email.link.href}`, unsubscribe && `Unsubscribe: ${unsubscribe}`].filter(Boolean).join("\n\n");

  const request = fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${requireEnv("RESEND_API_KEY")}`, "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || "ARISE Orders <onboarding@resend.dev>",
      to: email.to,
      reply_to: email.replyTo,
      subject: email.subject,
      html,
      text,
      // Lets Gmail and other mail apps show their own Unsubscribe button.
      headers: unsubscribe ? { "List-Unsubscribe": `<${siteConfig.url}/api/newsletter/${query}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const res = await request.catch((error) => {
    throw new EmailRetryError(`Resend unreachable (${key})`, { cause: error });
  });
  if (!res.ok) {
    const message = `Resend failed (${key}): ${res.status} ${await res.text()}`;
    throw res.status === 429 || res.status >= 500 ? new EmailRetryError(message) : new Error(message);
  }
}

const itemLines = (items: NoteItem[]) => items.map((i) => `${i.name} (${i.colour}, ${i.size}) × ${i.qty}`).join("\n");

export const sendStoreEmail = (o: OrderEmail) =>
  send(
    {
      to: storeInbox(),
      replyTo: o.email ? [o.email] : undefined,
      subject: `New ${o.cod ? "COD " : ""}order ${o.orderNo}: ${formatPrice(o.amount)} from ${o.name || "a customer"}`,
      intro: `${o.cod ? "A new cash on delivery order is in. Collect the amount below on delivery." : "A new order has been paid."} Pack it, then update its shipping status, courier and tracking link in the Orders sheet.`,
      rows: [
        ["Order", o.orderNo],
        ["Items", itemLines(o.items)],
        [o.cod ? "Collect in cash" : "Amount", formatPrice(o.amount)],
        ["Name", o.name],
        ["Phone", o.phone],
        ["Email", o.email],
        ["Address", o.address],
        ["Payment id", o.paymentId],
      ],
    },
    `store-${o.paymentId || o.orderNo}`,
  );

export const sendCustomerEmail = (o: OrderEmail) =>
  send(
    {
      to: [o.email],
      replyTo: storeInbox(),
      subject: `Your ${siteConfig.name} order ${o.orderNo} is confirmed`,
      intro: `Hi ${o.name},\n\nThanks for your order. ${o.cod ? "We'll" : "We've received your payment and will"} ship it in ${siteConfig.policy.dispatchDays}.${o.cod ? " Please keep the cash ready for the courier." : ""} Questions? Just reply to this email.`,
      rows: [
        ["Order number", o.orderNo],
        ["Items", itemLines(o.items)],
        [o.cod ? "Pay on delivery" : "Total paid", formatPrice(o.amount)],
        ["Delivering to", `${o.address}\n${o.phone}`],
        ["Payment id", o.paymentId],
      ],
      link: { href: `${siteConfig.url}/track-order?order=${o.orderNo}`, label: "Track your order" },
    },
    `customer-${o.paymentId || o.orderNo}`,
  );

export const sendWelcomeEmail = (email: string, unsubscribeId: string) =>
  send(
    {
      to: [email],
      replyTo: storeInbox(),
      subject: `Welcome to the ${siteConfig.name} list`,
      intro: "Thanks for joining The Rise List. You'll be the first to hear about new drops, restocks and offers.",
      rows: [],
      link: { href: `${siteConfig.url}/shop`, label: "Shop the collection" },
      unsubscribeId,
    },
    `welcome-${unsubscribeId}`,
  );
