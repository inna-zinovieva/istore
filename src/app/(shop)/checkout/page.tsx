import type { Metadata } from "next";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = {
  title: "Оформлення замовлення | Istore",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-5xl leading-none font-extrabold uppercase">Оформлення замовлення</h1>
      <CheckoutForm />
    </div>
  );
}
