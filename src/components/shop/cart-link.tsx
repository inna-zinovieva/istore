"use client";

import { ShoppingBagIcon } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/lib/cart-store";
import { CountBadge } from "./count-badge";

export function CartLink() {
  const count = useCart().reduce((sum, item) => sum + item.quantity, 0);
  return (
    <Link
      href="/cart"
      className="relative flex size-11 items-center justify-center rounded-full outline-none hover:bg-ink/5 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ShoppingBagIcon aria-hidden="true" className="size-5" />
      <span className="sr-only">Кошик</span>
      <CountBadge count={count} />
    </Link>
  );
}
