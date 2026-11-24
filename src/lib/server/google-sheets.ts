import { createSign } from "node:crypto";
import { requireEnv } from "./env";

/**
 * Order log in a Google Sheet, written by a service account (no SDK needed).
 *
 * Setup: create a service account in Google Cloud, enable the Sheets API, download
 * its JSON key into GOOGLE_SERVICE_ACCOUNT_JSON, and share the sheet with the
 * service account's email as an Editor. The sheet needs a tab named "Orders"
 * whose first row holds the column headings in `ORDER_COLUMNS` order.
 *
 * The sheet holds customer addresses and phone numbers: share it only with the
 * client and the developer.
 */
const TAB = "Orders";

export const ORDER_COLUMNS = [
  "timestamp",
  "razorpay_order_id",
  "razorpay_payment_id",
  "status",
  "name",
  "phone",
  "email",
  "address",
  "items",
  "size/colour",
  "amount",
  "shipping status",
] as const;

type ServiceAccount = { client_email: string; private_key: string };

const base64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");

let cachedToken: { value: string; expires: number } | null = null;

async function getAccessToken() {
  if (cachedToken && cachedToken.expires > Date.now() + 60_000) return cachedToken.value;

  const account = JSON.parse(requireEnv("GOOGLE_SERVICE_ACCOUNT_JSON")) as ServiceAccount;
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/spreadsheets",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const signature = createSign("RSA-SHA256").update(`${header}.${claims}`).sign(account.private_key);
  const assertion = `${header}.${claims}.${base64url(signature)}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google token request failed: ${res.status} ${await res.text()}`);
  const { access_token, expires_in } = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: access_token, expires: Date.now() + expires_in * 1000 };
  return access_token;
}

async function sheets(path: string, init?: RequestInit) {
  const sheetId = requireEnv("GOOGLE_SHEET_ID");
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${await getAccessToken()}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google Sheets ${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}

/** True if a row with this Razorpay payment id already exists (webhook dedupe). */
export async function hasPayment(paymentId: string) {
  const data = (await sheets(`/values/${encodeURIComponent(`${TAB}!C:C`)}`)) as { values?: string[][] };
  return (data.values ?? []).some(([cell]) => cell === paymentId);
}

export async function appendOrderRow(row: Record<(typeof ORDER_COLUMNS)[number], string>) {
  const range = encodeURIComponent(`${TAB}!A:L`);
  // RAW keeps phone numbers and ids as text (no formula or number parsing).
  await sheets(`/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: "POST",
    body: JSON.stringify({ values: [ORDER_COLUMNS.map((c) => row[c])] }),
  });
}
