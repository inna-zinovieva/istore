import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Кошик | Istore", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-5xl leading-none font-extrabold uppercase">Кошик</h1>
      <CartView />
    </div>
  );
}
