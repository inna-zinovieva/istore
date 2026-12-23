"use client";

import { ShoppingBagIcon } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/lib/cart-store";

export function CartLink() {
  const count = useCart().reduce((sum, item) => sum + item.quantity, 0);
  return (
    <Link href="/cart" className="flex items-center gap-2 underline-offset-4 hover:underline">
      <ShoppingBagIcon aria-hidden="true" className="size-5" />
      Кошик
      {count > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-track px-1.5 text-xs font-semibold text-white tabular-nums">
          {count}
        </span>
      )}
    </Link>
  );
}
