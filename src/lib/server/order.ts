import { getProductById, getStock, hasPrice, sizes, type Size } from "@/data/products";
import { customerFields, type Customer } from "@/lib/checkout";
import { getShipping } from "@/lib/shipping";

/**
 * Turns an untrusted checkout request into a priced order. Prices and stock come
 * from the catalog only; the browser just says what it wants.
 */

export const MAX_LINES = 8; // Each line takes one Razorpay note (15 max, 7 used for the order itself).
const MAX_QTY = 10;

export type OrderLine = { productId: string; name: string; colour: string; size: Size; qty: number; price: number };
export type PricedOrder = { lines: OrderLine[]; customer: Customer; subtotal: number; shipping: number; total: number };

type Result = { ok: true; order: PricedOrder } | { ok: false; error: string };

const EMAIL = /^[a-z0-9_][^\s@,;<>"]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
/** One line of plain text: no emoji (Razorpay may refuse them) or invisible control characters. */
const clean = (v: unknown) =>
  typeof v === "string"
    ? v.replace(/[\p{Extended_Pictographic}\p{Cs}\u200d\ufe0f]/gu, "").replace(/[\s\p{Cc}]+/gu, " ").trim()
    : "";

function parseCustomer(raw: unknown): Customer | string {
  const src = (raw ?? {}) as Record<string, unknown>;
  const out = {} as Customer;
  for (const f of customerFields) {
    const value = clean(src[f.name]);
    if (!value) return `${f.label} is required.`;
    if (value.length > f.maxLength) return `${f.label} is too long.`;
    if (f.pattern && !new RegExp(`^(?:${f.pattern})$`).test(value)) return `Enter a valid ${f.label.toLowerCase()}.`;
    out[f.name] = value;
  }
  if (!EMAIL.test(out.email)) return "Enter a valid email.";
  out.phone = out.phone.replace(/\D/g, "").slice(-10); // "+91 98765 43210" is fine to type.
  return out;
}

export function buildOrder(body: unknown): Result {
  const { items, customer: rawCustomer } = (body ?? {}) as { items?: unknown; customer?: unknown };

  if (!Array.isArray(items) || items.length === 0) return { ok: false, error: "Your bag is empty." };
  if (items.length > MAX_LINES) return { ok: false, error: `Checkout takes up to ${MAX_LINES} different items per order.` };

  const lines: OrderLine[] = [];
  for (const raw of items as Record<string, unknown>[]) {
    const product = getProductById(String(raw?.productId));
    const size = raw?.size as Size;
    const colour = String(raw?.colour);
    const qty = Number(raw?.qty);
    if (!product || !hasPrice(product) || !sizes.includes(size) || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      return { ok: false, error: "Something in your bag is no longer available. Please refresh and try again." };
    }
    if (lines.some((l) => l.productId === product.id && l.colour === colour && l.size === size)) {
      return { ok: false, error: "Your bag has a duplicate item. Please refresh and try again." };
    }
    if (getStock(product, colour, size) < qty) {
      return { ok: false, error: `${product.name} (${colour}, ${size}) doesn't have enough stock. Please lower the quantity.` };
    }
    lines.push({ productId: product.id, name: product.name, colour, size, qty, price: product.price });
  }

  const customer = parseCustomer(rawCustomer);
  if (typeof customer === "string") return { ok: false, error: customer };

  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const shipping = getShipping(subtotal);
  return { ok: true, order: { lines, customer, subtotal, shipping, total: subtotal + shipping } };
}

// ---------------------------------------------------------------------------
// Razorpay notes: up to 15 keys, 256 characters each. They carry the whole order,
// so the webhook (and the Razorpay dashboard) can see what was bought and where it goes.
// ---------------------------------------------------------------------------

const SEP = " | ";
const cut = (s: string) => s.slice(0, 256); // The field limits in lib/checkout.ts keep a full address under this.

export const addressLine = (c: Customer) => `${c.address}, ${c.city}, ${c.state} ${c.pincode}`;

export function toNotes(order: PricedOrder, orderNo: string): Record<string, string> {
  const { customer: c } = order;
  const notes: Record<string, string> = {
    order_no: orderNo,
    name: cut(c.name),
    phone: c.phone,
    email: cut(c.email),
    address: cut(addressLine(c)),
    subtotal: String(order.subtotal),
    shipping: String(order.shipping),
  };
  order.lines.forEach((l, i) => {
    notes[`item_${i + 1}`] = cut([l.name.replaceAll("|", "/"), l.colour, l.size, l.qty, l.price].join(SEP));
  });
  return notes;
}

export type NoteItem = { name: string; colour: string; size: string; qty: string };

export function itemsFromNotes(notes: Record<string, string> | undefined): NoteItem[] {
  return Object.entries(notes ?? {})
    .filter(([k]) => k.startsWith("item_"))
    .sort(([a], [b]) => Number(a.slice(5)) - Number(b.slice(5)))
    .map(([, v]) => {
      const [name = "", colour = "", size = "", qty = ""] = v.split(SEP);
      return { name, colour, size, qty };
    });
}
