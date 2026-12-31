import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/data/products";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description: `Worldwide shipping, free across India over a minimum order, easy exchanges, ${siteConfig.cod ? "cash on delivery" : "secure payments"} and fit help from the ARISE team.`,
  alternates: { canonical: "/services" },
};

const { policy } = siteConfig;

// ⚠️ PLACEHOLDER: confirm each service with the client, especially gym and team orders.
const services: { icon: IconName; title: string; body: string; href: string; cta: string }[] = [
  {
    icon: "truck",
    title: "Shipping worldwide",
    body: `Free across India on orders over ${formatPrice(siteConfig.freeShippingOver)}, dispatched in ${policy.dispatchDays}. Outside India? Message us for a shipping quote.`,
    href: "/shipping-policy",
    cta: "Shipping policy",
  },
  {
    icon: "calendar",
    title: `${policy.returnDays}-day returns`,
    body: "Wrong size or not quite right? Return or exchange unworn items with tags within the window.",
    href: "/refund-policy",
    cta: "Refund policy",
  },
  {
    icon: "rupee",
    title: siteConfig.cod ? "Cash on delivery" : "Secure payments",
    body: `${siteConfig.cod ? "Pay in cash when your order arrives, anywhere in India." : "UPI, cards and netbanking through Razorpay."} Prices include GST, with no hidden charges.`,
    href: "/pricing",
    cta: "See pricing",
  },
  {
    icon: "stretch",
    title: "Fit help",
    body: "Not sure about your size? Send us your height, weight and usual size and we'll recommend one.",
    href: "/faq#size-guide",
    cta: "Size & fit",
  },
  {
    icon: "bag",
    title: "Gym & team orders",
    body: "Kitting out a gym, team or event? Message us for bulk quantities and we'll put together a quote.",
    href: "/contact",
    cta: "Get in touch",
  },
];

export default function ServicesPage() {
  return (
    <>
      <PageHeader eyebrow="Services" title={"More than\nthe gear."} intro="Everything that comes with an ARISE order, from the first DM to the doorstep." />
      <Container className="py-12 lg:py-15">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => {
            const dark = i % 4 === 0 || i % 4 === 3;
            const external = s.href.startsWith("http");
            return (
              <li key={s.title} className={cn("flex flex-col p-6 sm:p-8", dark ? "bg-foreground text-inverse" : "bg-surface")}>
                <Icon name={s.icon} className="size-6" />
                <h2 className="type-feature mt-10">{s.title}</h2>
                <p className={cn("type-small mt-2.5", dark ? "text-inverse-subtle" : "text-muted")}>{s.body}</p>
                <ButtonLink
                  href={s.href}
                  variant="link"
                  className="mt-6 self-start"
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {s.cta}
                </ButtonLink>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
