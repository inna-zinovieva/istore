"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductPhoto } from "@/components/shop/product-photo";
import { Button } from "@/components/ui/button";
import { setQuantity, type CartItem } from "@/lib/cart";
import { updateCart, useCart } from "@/lib/cart-store";
import type { CartVariant } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";

export function CartView() {
  const items = useCart();
  const [variants, setVariants] = useState<Map<string, CartVariant>>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Sorted, so changing a quantity does not load the same data again
  const ids = items.map((item) => item.id).sort().join(",");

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

  if (items.length === 0) {
    return (
      <p>
        У кошику порожньо.{" "}
        <Link href="/catalog" className="underline underline-offset-4">
          Перейти до каталогу
        </Link>
      </p>
    );
  }
  if (failed) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>Не вдалося завантажити кошик.</p>
        <Button variant="outline" onClick={() => setAttempt(attempt + 1)}>
          Спробувати ще раз
        </Button>
      </div>
    );
  }
  if (!variants) return <p className="text-muted-foreground">Завантаження…</p>;

  const total = items.reduce((sum, item) => {
    const variant = variants.get(item.id);
    return variant ? sum + variant.product.price * Math.min(item.quantity, variant.available) : sum;
  }, 0);

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_18rem]">
      <ul className="divide-y border-y">
        {items.map((item) => (
          <CartRow key={item.id} item={item} variant={variants.get(item.id)} />
        ))}
      </ul>
      <section aria-label="Підсумок" className="flex flex-col gap-4 self-start rounded-lg border p-4">
        <p className="flex justify-between gap-4 font-semibold">
          <span>Разом</span>
          <span className="tabular-nums">{formatPrice(total)}</span>
        </p>
        <Button size="lg" disabled>
          Оформити замовлення
        </Button>
        <p className="text-sm text-muted-foreground">Оформлення замовлень скоро запрацює.</p>
      </section>
    </div>
  );
}

function CartRow({ item, variant }: { item: CartItem; variant?: CartVariant }) {
  const change = (quantity: number) => updateCart((items) => setQuantity(items, item.id, quantity));
  const remove = (
    <Button variant="ghost" size="sm" onClick={() => change(0)}>
      Прибрати
    </Button>
  );

  if (!variant) {
    return (
      <li className="flex items-center justify-between gap-4 py-4">
        <p className="text-muted-foreground">Цей товар більше не продається.</p>
        {remove}
      </li>
    );
  }

  const { product, available } = variant;
  const name = `${product.name}, ${variant.color}, ${variant.size}`;
  const tooMany = item.quantity > available;
  return (
    <li className="flex gap-4 py-4">
      <ProductPhoto className="w-20 shrink-0 self-start" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
          <Link
            href={`/products/${product.slug}`}
            className="font-medium break-words underline-offset-4 hover:underline"
          >
            {product.name}
          </Link>
          <span className="tabular-nums">
            {formatPrice(product.price * Math.min(item.quantity, available))}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          {variant.color}, {variant.size}
        </p>
        {tooMany && (
          <p role="alert" className="text-sm text-destructive">
            {available === 0 ? "Немає в наявності." : `Залишилось лише ${available} шт.`}
          </p>
        )}
        <div className="flex items-center gap-2">
          {available > 0 && (
            <>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Зменшити кількість: ${name}`}
                disabled={item.quantity <= 1}
                onClick={() => change(Math.min(item.quantity - 1, available))}
              >
                <MinusIcon />
              </Button>
              <span className="w-8 text-center tabular-nums">{item.quantity}</span>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Збільшити кількість: ${name}`}
                disabled={item.quantity >= available}
                onClick={() => change(item.quantity + 1)}
              >
                <PlusIcon />
              </Button>
            </>
          )}
          {remove}
        </div>
      </div>
    </li>
  );
}
