"use client";

import { ShoppingBagIcon } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/lib/cart-store";
import { CountBadge } from "./count-badge";

export function CartLink() {
  const count = useCart().reduce((sum, item) => sum + item.quantity, 0);
  return (
    <Link href="/cart" className="flex items-center gap-2 underline-offset-4 hover:underline">
      <ShoppingBagIcon aria-hidden="true" className="size-5" />
      <span className="sr-only sm:not-sr-only">Кошик</span>
      <CountBadge count={count} />
    </Link>
  );
}
