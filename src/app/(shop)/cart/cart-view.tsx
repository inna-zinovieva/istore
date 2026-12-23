"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { cartNotice } from "@/components/shop/cart-notice";
import { ProductPhoto } from "@/components/shop/product-photo";
import { Button, buttonVariants } from "@/components/ui/button";
import { setQuantity, type CartItem } from "@/lib/cart";
import { updateCart } from "@/lib/cart-store";
import type { CartVariant } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { useCartDetails } from "@/lib/use-cart-details";
import { cn } from "@/lib/utils";

export function CartView() {
  const cart = useCartDetails();
  const notice = cartNotice(cart);
  if (notice) return notice;

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_18rem]">
      <ul className="divide-y border-y">
        {cart.lines.map(({ item, variant }) => (
          <CartRow key={item.id} item={item} variant={variant} />
        ))}
      </ul>
      <section aria-label="Підсумок" className="flex flex-col gap-4 self-start rounded-lg border p-4">
        <p className="flex justify-between gap-4 font-semibold">
          <span>Разом</span>
          <span className="tabular-nums">{formatPrice(cart.total)}</span>
        </p>
        {cart.ready ? (
          <Link
            href="/checkout"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 rounded-2xl bg-ink text-base text-white hover:bg-ink/85",
            )}
          >
            Оформити замовлення
          </Link>
        ) : (
          <p className="text-sm text-destructive">
            Щоб оформити замовлення, змініть кількість або приберіть товари, яких бракує.
          </p>
        )}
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
      <ProductPhoto
        url={variant?.product.images[0]?.url}
        name={variant?.product.name}
        color={variant?.color}
        sizes="80px"
        className="w-20 shrink-0 self-start"
      />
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
