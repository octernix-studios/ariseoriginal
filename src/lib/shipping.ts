import { siteConfig } from "./site";

/** Shipping in rupees: a flat fee below the free-shipping threshold. Used by the bag and the server. */
export function getShipping(subtotal: number) {
  return subtotal === 0 || subtotal >= siteConfig.freeShippingOver ? 0 : siteConfig.shippingFee;
}
