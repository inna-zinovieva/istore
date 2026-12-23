"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-store";

export function CartLink() {
  const count = useCart().reduce((sum, item) => sum + item.quantity, 0);
  return (
    <Link href="/cart" className="hover:underline hover:underline-offset-4">
      Кошик{count > 0 && ` (${count})`}
    </Link>
  );
}
