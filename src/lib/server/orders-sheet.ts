import type { NoteItem } from "./order";
import { sheets } from "./google-sheets";
import { formatPrice } from "@/data/products";
import type { Customer } from "@/lib/checkout";

/**
 * The "Orders" tab: one row per order, added when the customer continues to payment
 * and updated by the Razorpay webhook. Cash on delivery orders are added once, as "COD". The client fills in the last three columns
 * (shipping status, courier, tracking link), which the Track order page reads.
 *
 * Columns are found by position, so don't reorder them in the sheet.
 * It holds customer addresses and phone numbers: share it only with the client and the developer.
 */
const TAB = "Orders";

export const ORDER_COLUMNS = [
  "Order no",
  "Date",
  "Payment status",
  "Name",
  "Phone",
  "Email",
  "Address",
  "Items",
  "Size / colour",
  "Amount",
  "Razorpay order id",
  "Razorpay payment id",
  "Shipping status",
  "Courier",
  "Tracking link",
] as const;

type Column = (typeof ORDER_COLUMNS)[number];
export type OrderRow = Record<Column, string>;
export type PaymentStatus = "Payment pending" | "Paid" | "Failed" | "COD";

const letter = (column: Column) => String.fromCharCode(65 + ORDER_COLUMNS.indexOf(column));
const range = (cells: string) => `${TAB}!${cells}`;
const ALL = range(`A2:${letter("Tracking link")}`);

const toRow = (cells: string[]) => Object.fromEntries(ORDER_COLUMNS.map((c, i) => [c, String(cells[i] ?? "")])) as OrderRow;

type NewRow = {
  orderNo: string;
  razorpayOrderId: string;
  paymentId?: string;
  status: PaymentStatus;
  customer: Pick<Customer, "name" | "phone" | "email"> & { address: string };
  lines: (Omit<NoteItem, "qty"> & { qty: number | string })[];
  /** Rupees. */
  amount: number;
};

export async function appendOrder(o: NewRow) {
  const row: OrderRow = {
    "Order no": o.orderNo,
    Date: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }),
    "Payment status": o.status,
    Name: o.customer.name,
    Phone: o.customer.phone,
    Email: o.customer.email,
    Address: o.customer.address,
    Items: o.lines.map((l) => `${l.name} × ${l.qty}`).join("\n"),
    "Size / colour": o.lines.map((l) => `${l.size} / ${l.colour}`).join("\n"),
    Amount: formatPrice(o.amount),
    "Razorpay order id": o.razorpayOrderId,
    "Razorpay payment id": o.paymentId ?? "",
    "Shipping status": "",
    Courier: "",
    "Tracking link": "",
  };
  // RAW keeps phone numbers and ids as text (no formula or number parsing).
  await sheets(`/values/${encodeURIComponent(ALL)}:append?valueInputOption=RAW&insertDataOption=OVERWRITE`, {
    method: "POST",
    body: JSON.stringify({ values: [ORDER_COLUMNS.map((c) => row[c])] }),
  });
}

async function readOrders(): Promise<OrderRow[]> {
  const data = (await sheets(`/values/${encodeURIComponent(ALL)}`)) as { values?: string[][] };
  return (data.values ?? []).map(toRow);
}

/** The order's row and its row number in the sheet, or null. */
export async function findByRazorpayOrder(razorpayOrderId: string) {
  const rows = await readOrders();
  const i = rows.findIndex((r) => r["Razorpay order id"] === razorpayOrderId);
  return i === -1 ? null : { row: rows[i], rowNumber: i + 2 };
}

/** Writes only the two payment cells, so the client's shipping edits are never touched. */
export async function setPayment(rowNumber: number, status: PaymentStatus, paymentId: string) {
  const cell = (column: Column, value: string) => ({ range: range(`${letter(column)}${rowNumber}`), values: [[value]] });
  await sheets("/values:batchUpdate", {
    method: "POST",
    body: JSON.stringify({ valueInputOption: "RAW", data: [cell("Payment status", status), cell("Razorpay payment id", paymentId)] }),
  });
}

/**
 * Lookup for the Track order page. Rows are kept for a few seconds so a burst of
 * lookups can't use up the Sheets quota that recording orders depends on.
 */
const CACHE_MS = 15_000;
let cache: { rows: Promise<OrderRow[]>; at: number } | null = null;

export async function findForTracking(orderNo: string, phone: string) {
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    const rows = readOrders();
    cache = { rows, at: Date.now() };
    rows.catch(() => (cache = null));
  }
  const digits = (s: string) => s.replace(/\D/g, "").slice(-10);
  return (await cache.rows).find((r) => r["Order no"] === orderNo && digits(r.Phone) === phone) ?? null;
}
