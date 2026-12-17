import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Header } from "@/components/layout/Header";
import { BranchPicker } from "@/components/layout/BranchPicker";
import { CartDrawer } from "@/components/checkout/CartDrawer";

export const metadata: Metadata = { title: "Оформление заказа — The Bull" };

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <CheckoutForm />
      <CartDrawer />
      <BranchPicker />
    </>
  );
}
