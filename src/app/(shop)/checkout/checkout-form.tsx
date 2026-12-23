"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { cartNotice } from "@/components/shop/cart-notice";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/money";
import { useCartDetails } from "@/lib/use-cart-details";
import { placeOrder } from "./actions";
import { DeliveryFields } from "./delivery-fields";
import { Field } from "./field";

type Props = { customer?: { name: string; email: string; phone?: string } };

export function CheckoutForm({ customer }: Props) {
  const cart = useCartDetails();
  const [placed, setPlaced] = useState(false);
  const attempt = useRef({ items: "", publicId: "" });

  if (placed) return <p role="status">Замовлення прийнято, відкриваємо його…</p>;
  const notice = cartNotice(cart);
  if (notice) return notice;

  async function submit(formData: FormData) {
    // The same cart keeps the same code, so trying again after a lost
    // connection cannot create a second order.
    const items = JSON.stringify(cart.items);
    if (attempt.current.items !== items) {
      attempt.current = { items, publicId: crypto.randomUUID() };
    }
    const result = await placeOrder(
      { publicId: attempt.current.publicId, items: cart.items, expectedTotal: cart.total },
      formData,
    );
    if (result.orderId) {
      setPlaced(true);
      updateCart(() => []);
      // Full page load, so the filled-in form is not kept for the next order.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/orders/${result.orderId}`);
    } else {
      // Prices or stock may have changed
      cart.reload();
    }
    return result;
  }

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_20rem]">
      <ActionForm action={submit} className="flex flex-col gap-4">
        {!customer && (
          <p className="text-sm">
            <Link href="/account/login?next=/checkout" className="underline underline-offset-4">
              Увійдіть
            </Link>
            , щоб бачити замовлення в акаунті, або продовжуйте без реєстрації.
          </p>
        )}
        <Field
          label="Ім’я та прізвище"
          name="customerName"
          autoComplete="name"
          defaultValue={customer?.name}
          maxLength={100}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Телефон"
            name="customerPhone"
            type="tel"
            autoComplete="tel"
            defaultValue={customer?.phone}
            placeholder="050 123 45 67"
            required
          />
          <Field
            label="Пошта (необов’язково)"
            name="customerEmail"
            type="email"
            autoComplete="email"
            defaultValue={customer?.email}
            maxLength={200}
          />
        </div>
        <DeliveryFields />
        <div className="flex flex-col gap-2">
          <Label htmlFor="comment">Коментар (необов’язково)</Label>
          <Textarea id="comment" name="comment" rows={3} maxLength={1000} />
        </div>
        {cart.ready ? (
          <Button type="submit" size="lg" className="h-12 rounded-2xl bg-ink text-base text-white hover:bg-ink/85">
            Підтвердити й перейти до оплати
          </Button>
        ) : (
          <p className="text-destructive">
            Деяких товарів бракує.{" "}
            <Link href="/cart" className="underline underline-offset-4">
              Змінити кошик
            </Link>
          </p>
        )}
      </ActionForm>

      <section aria-label="Ваше замовлення" className="flex flex-col gap-4 self-start rounded-lg border p-4">
        <h2 className="font-semibold">Ваше замовлення</h2>
        <ul className="flex flex-col gap-3 text-sm">
          {cart.lines.map(
            ({ item, variant }) =>
              variant && (
                <li key={item.id} className="flex justify-between gap-4">
                  <span className="min-w-0 break-words">
                    {variant.product.name}
                    <span className="block text-muted-foreground">
                      {variant.color}, {variant.size} × {item.quantity}
                    </span>
                  </span>
                  <span className="whitespace-nowrap tabular-nums">
                    {formatPrice(variant.product.price * item.quantity)}
                  </span>
                </li>
              ),
          )}
        </ul>
        <p className="flex justify-between gap-4 border-t pt-4 font-semibold">
          <span>Разом</span>
          <span className="tabular-nums">{formatPrice(cart.total)}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          Доставка оплачується окремо. Оплатити замовлення потрібно протягом години.
        </p>
      </section>
    </div>
  );
}
