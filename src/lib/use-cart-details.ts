"use client";

import { useCallback, useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";
import type { CartVariant } from "@/lib/catalog";
import { useInBrowser } from "@/lib/use-in-browser";

// The cart together with current names, prices and stock from the server.
export function useCartDetails() {
  const items = useCart();
  const inBrowser = useInBrowser();
  const [variants, setVariants] = useState<Map<string, CartVariant>>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  // Sorted, so changing a quantity does not load the same data again
  const ids = items
    .map((item) => item.id)
    .sort()
    .join(",");

  useEffect(() => {
    if (!ids) return;
    const controller = new AbortController();
    fetch(`/api/cart?ids=${ids}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        const list: CartVariant[] = await response.json();
        setVariants(new Map(list.map((variant) => [variant.id, variant])));
        setFailed(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [ids, attempt]);

  const lines = items.map((item) => ({ item, variant: variants?.get(item.id) }));
  return {
    items,
    lines,
    empty: inBrowser && items.length === 0,
    failed,
    loading: variants === undefined,
    reload,
    // Everything in the cart can be ordered in the chosen quantity
    ready: lines.every(({ item, variant }) => variant && item.quantity <= variant.available),
    total: lines.reduce(
      (sum, { item, variant }) =>
        variant ? sum + variant.product.price * Math.min(item.quantity, variant.available) : sum,
      0,
    ),
  };
}
