import type { CartLine } from "./cart";

/** Shipping details collected on the bag page. Shared by the form and the create-order route. */
export type Customer = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export type CreateOrderRequest = { items: CartLine[]; customer: Customer };

export type CreateOrderResponse =
  | { ok: true; orderNo: string; orderId: string; amount: number; currency: "INR"; keyId: string }
  | { ok: false; error: string };

export type PlaceCodOrderResponse = { ok: true; orderNo: string } | { ok: false; error: string };

/** Field rules, used for browser validation attributes and re-checked on the server. */
export const customerFields: {
  name: keyof Customer;
  label: string;
  errorText: string;
  autoComplete: string;
  type?: string;
  inputMode?: "numeric" | "tel" | "email";
  pattern?: string;
  maxLength: number;
  wide?: boolean;
}[] = [
  { name: "name", errorText: "Enter your full name.", label: "Full name", autoComplete: "name", maxLength: 80, wide: true },
  { name: "phone", errorText: "Enter a 10-digit Indian mobile number.", label: "Mobile number", autoComplete: "tel-national", type: "tel", inputMode: "tel", pattern: "(\\+?91[ \\-]?|0)?[6-9][0-9]{4}[ \\-]?[0-9]{5}", maxLength: 16 },
  { name: "email", errorText: "Enter a valid email, like name@example.com.", label: "Email", autoComplete: "email", type: "email", inputMode: "email", maxLength: 120 },
  { name: "address", errorText: "Enter your house number, street and area.", label: "Address (house, street, area)", autoComplete: "street-address", maxLength: 140, wide: true },
  { name: "city", errorText: "Enter your city.", label: "City", autoComplete: "address-level2", maxLength: 50 },
  { name: "state", errorText: "Enter your state.", label: "State", autoComplete: "address-level1", maxLength: 50 },
  { name: "pincode", errorText: "Enter a 6-digit PIN code.", label: "PIN code", autoComplete: "postal-code", inputMode: "numeric", pattern: "[1-9][0-9]{5}", maxLength: 6 },
];
