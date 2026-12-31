/**
 * FAQ copy. ⚠️ PLACEHOLDER answers written from the site config: the client must
 * confirm shipping times, returns, fabric details and the size chart before they're final.
 */
import { formatPrice } from "./products";
import { siteConfig } from "@/lib/site";

const { policy, contact, social } = siteConfig;

export type Faq = { q: string; a: string };

export const faqGroups: { id: string; title: string; items: Faq[] }[] = [
  {
    id: "orders",
    title: "Orders & payment",
    items: [
      {
        q: "How do I place an order?",
        a: siteConfig.checkoutEnabled
          ? `Pick your colour and size, add it to your bag and check out. ${siteConfig.cod ? "You pay in cash when it arrives." : "Payment is handled securely by Razorpay."}`
          : `Online orders open soon. Follow us on Instagram (${social.instagram.handle}) to hear the moment they do.`,
      },
      {
        q: "Which payment methods do you accept?",
        a: siteConfig.cod
          ? "Cash on delivery for now, across India. Online payment by UPI, card and netbanking is coming soon."
          : "UPI (Google Pay, PhonePe, Paytm and others), debit and credit cards, and netbanking, all through Razorpay. We never see or store your card details.",
      },
      { q: "Do you offer cash on delivery?", a: siteConfig.cod ? "Yes, across India. Pay in cash when your order arrives." : "Not right now. All orders are prepaid, which keeps our prices low." },
      { q: "Are prices inclusive of GST?", a: "Yes. Every price on the site includes GST. Shipping, if any, is shown before you order." },
    ],
  },
  {
    id: "shipping",
    title: "Shipping",
    items: [
      {
        q: "How much does shipping cost?",
        a: `Shipping is free across India on orders over ${formatPrice(siteConfig.freeShippingOver)}. Below that, it's a flat ${formatPrice(siteConfig.shippingFee)}.`,
      },
      {
        q: "Do you ship outside India?",
        a: `Yes, we ship worldwide. Online checkout is for Indian addresses for now, so for international orders email ${contact.email} or DM us on Instagram (${social.instagram.handle}) with the items, sizes and your address. We'll quote shipping for your country before you pay. Customs duties, if any, are paid by the recipient.`,
      },
      {
        q: "How long will my order take?",
        a: `We dispatch in ${policy.dispatchDays}. Delivery usually takes ${policy.deliveryDays} after dispatch, depending on your PIN code.`,
      },
      {
        q: "How do I track my order?",
        a: `Open Track your order (linked at the bottom of every page) and enter your order number and mobile number. You'll see the courier and tracking link once it ships. Need help? Email ${contact.email} or DM us on Instagram.`,
      },
    ],
  },
  {
    id: "returns",
    title: "Returns & exchanges",
    items: [
      {
        q: "Can I return or exchange an item?",
        a: `Yes, within ${policy.returnDays} days of delivery, as long as it's unworn, unwashed and has its tags on. See the refund policy for details.`,
      },
      { q: "How do I start a return?", a: `Email ${contact.email} or DM us on Instagram with your order details and the reason. We'll guide you through it.` },
      { q: "When will I get my refund?", a: `Once we receive and check the item, we refund ${siteConfig.cod ? "cash on delivery orders to your UPI or bank account" : "to your original payment method"} within 5–7 business days.` },
    ],
  },
  {
    id: "size-guide",
    title: "Size & fit",
    items: [
      {
        q: "Which size should I pick?",
        a: "Our compression wear is cut for a snug, second-skin fit. If you're between sizes or prefer a relaxed fit, size up. Hoodies, henleys and joggers have a regular fit, so take your usual size.",
      },
      {
        q: "Is there a size chart?",
        a: `Yes. Open "Size chart" on the shop page for measurements in centimetres. Still unsure? DM us your height, weight and usual size on Instagram (${social.instagram.handle}) and we'll recommend one.`,
      },
      { q: "How do I wash it?", a: "Wash cold, inside out, and skip the tumble dryer to keep the fit and colour. Check the care label on each piece." },
    ],
  },
];
