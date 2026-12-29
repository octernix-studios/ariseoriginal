import { useSyncExternalStore } from "react";
import { getProductById, getStock, hasPrice, sizes, type Product, type Size } from "@/data/products";
import { getShipping } from "./shipping";

/**
 * Shopping bag, kept in localStorage so it survives reloads and closed tabs.
 * Only ids, colour, size and quantity are stored. Prices always come from the
 * catalog, and the server recomputes the total at checkout anyway.
 */
export type CartLine = { productId: string; colour: string; size: Size; qty: number };

export const MAX_QTY_PER_LINE = 10;
const KEY = "arise-cart-v1";
const EMPTY: CartLine[] = [];

let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

const sameLine = (a: CartLine, b: Omit<CartLine, "qty">) =>
  a.productId === b.productId && a.colour === b.colour && a.size === b.size;

/** Drops anything the catalog no longer sells, so stale bags can't break checkout. */
function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return EMPTY;
  const seen = new Set<string>();
  return raw.flatMap((l): CartLine[] => {
    const product = getProductById(l?.productId);
    if (!product || !sizes.includes(l.size) || !Number.isInteger(l.qty) || l.qty < 1) return [];
    const key = `${l.productId}|${l.colour}|${l.size}`;
    if (seen.has(key)) return [];
    seen.add(key);
    const max = Math.min(MAX_QTY_PER_LINE, getStock(product, l.colour, l.size));
    return max > 0 ? [{ productId: product.id, colour: l.colour, size: l.size, qty: Math.min(l.qty, max) }] : [];
  });
}

function read() {
  if (loaded) return lines;
  loaded = true;
  try {
    lines = sanitize(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
  } catch {
    lines = EMPTY;
  }
  return lines;
}

function write(next: CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: the bag still works for this page view.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep tabs in sync.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const cart = {
  add(line: CartLine) {
    const current = read();
    const existing = current.find((l) => sameLine(l, line));
    const product = getProductById(line.productId);
    if (!product) return;
    const max = Math.min(MAX_QTY_PER_LINE, getStock(product, line.colour, line.size));
    const qty = Math.min((existing?.qty ?? 0) + line.qty, max);
    if (qty < 1) return;
    write(existing ? current.map((l) => (l === existing ? { ...l, qty } : l)) : [...current, { ...line, qty }]);
  },
  setQty(line: Omit<CartLine, "qty">, qty: number) {
    write(qty < 1 ? read().filter((l) => !sameLine(l, line)) : read().map((l) => (sameLine(l, line) ? { ...l, qty } : l)));
  },
  remove(line: Omit<CartLine, "qty">) {
    write(read().filter((l) => !sameLine(l, line)));
  },
  clear() {
    write(EMPTY);
  },
};

/** Current bag lines. Empty during server rendering and the first client render. */
export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export type PricedLine = CartLine & { product: Product; lineTotal: number; maxQty: number };

export function priceCart(cartLines: CartLine[]) {
  const priced = cartLines.flatMap((l): PricedLine[] => {
    const product = getProductById(l.productId);
    // Unpriced products can't be bought, so a stale line for one is dropped.
    if (!product || !hasPrice(product)) return [];
    const maxQty = Math.min(MAX_QTY_PER_LINE, getStock(product, l.colour, l.size));
    return [{ ...l, product, lineTotal: product.price * l.qty, maxQty }];
  });
  const subtotal = priced.reduce((sum, l) => sum + l.lineTotal, 0);
  const shipping = getShipping(subtotal);
  return { lines: priced, count: priced.reduce((n, l) => n + l.qty, 0), subtotal, shipping, total: subtotal + shipping };
}
