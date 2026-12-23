"use client";

import Link from "next/link";
import { useState } from "react";
import { ColorDot } from "@/components/shop/color-dot";
import { Button } from "@/components/ui/button";
import { addItem } from "@/lib/cart";
import { updateCart, useCart } from "@/lib/cart-store";
import { cn } from "@/lib/utils";

export type ShopVariant = { id: string; size: string; color: string; available: number };

export function VariantPicker({ variants }: { variants: ShopVariant[] }) {
  const colors = [...new Set(variants.map((variant) => variant.color))];
  const [color, setColor] = useState(
    () => (variants.find((variant) => variant.available > 0) ?? variants[0]).color,
  );
  const [size, setSize] = useState("");
  const sizes = variants.filter((variant) => variant.color === color);
  const selected = sizes.find((variant) => variant.size === size && variant.available > 0);
  const inCart = useCart().find((item) => item.id === selected?.id)?.quantity ?? 0;
  const allInCart = selected !== undefined && inCart >= selected.available;

  function addToCart() {
    if (selected) updateCart((items) => addItem(items, selected.id, selected.available));
  }

  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Колір</legend>
        <div className="flex flex-wrap gap-2">
          {colors.map((value) => (
            <Option key={value} name="color" value={value} checked={value === color} onSelect={setColor} />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Розмір</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((variant) => (
            <Option
              key={variant.id}
              name="size"
              value={variant.size}
              checked={variant === selected}
              disabled={variant.available === 0}
              onSelect={setSize}
            />
          ))}
        </div>
      </fieldset>
      <p role="status" className="text-sm text-muted-foreground">
        {availabilityText(sizes, selected)}
      </p>
      <div className="flex flex-col gap-3">
        <Button size="lg" className="h-12 bg-track text-base text-white hover:bg-track/90" disabled={!selected || allInCart} onClick={addToCart}>
          Додати в кошик
        </Button>
        <p role="status" className="min-h-5 text-sm">
          {inCart > 0 && (
            <>
              У кошику: {inCart} шт.{allInCart && " Більше додати не можна."}{" "}
              <Link href="/cart" className="underline underline-offset-4">
                Перейти до кошика
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

function availabilityText(sizes: ShopVariant[], selected?: ShopVariant) {
  if (sizes.every((variant) => variant.available === 0)) return "Цього кольору немає в наявності.";
  if (!selected) return "Виберіть розмір.";
  return selected.available <= 3 ? `Залишилось лише ${selected.available} шт.` : "Є в наявності.";
}

type OptionProps = {
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  onSelect: (value: string) => void;
};

function Option({ name, value, checked, disabled, onSelect }: OptionProps) {
  return (
    <label
      className={cn(
        "flex h-10 min-w-10 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm",
        "has-checked:border-foreground has-checked:bg-foreground has-checked:text-background",
        "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        disabled && "cursor-not-allowed text-muted-foreground line-through opacity-60",
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      {name === "color" && <ColorDot name={value} />}
      {value}
      {disabled && <span className="sr-only">, немає в наявності</span>}
    </label>
  );
}
