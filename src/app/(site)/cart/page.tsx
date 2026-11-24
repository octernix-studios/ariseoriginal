import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Your bag",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <Container className="pt-10 pb-14 lg:pt-15 lg:pb-20">
      <h1 className="type-heading">Your bag</h1>
      <div className="mt-8">
        <CartView />
      </div>
    </Container>
  );
}
