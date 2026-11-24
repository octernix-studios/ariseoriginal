import { requireEnv } from "./env";

/**
 * Store-owner order notification via Resend's REST API.
 * RESEND_FROM must be on a domain verified in Resend. Until then Resend's test
 * sender (onboarding@resend.dev) only delivers to the Resend account's own email.
 */
const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendOrderEmail(subject: string, rows: [label: string, value: string][]) {
  const html = `<h2>${escape(subject)}</h2><table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif">${rows
    .map(([k, v]) => `<tr><td style="color:#606060;vertical-align:top">${escape(k)}</td><td style="white-space:pre-line">${escape(v)}</td></tr>`)
    .join("")}</table>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${requireEnv("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || "ARISE Orders <onboarding@resend.dev>",
      to: requireEnv("NOTIFY_EMAIL").split(",").map((e) => e.trim()),
      subject,
      html,
      text,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Resend failed: ${res.status} ${await res.text()}`);
}
