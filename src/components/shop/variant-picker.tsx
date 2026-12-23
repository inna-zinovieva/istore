"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addItem } from "@/lib/cart";
import { updateCart, useCart } from "@/lib/cart-store";
import { colorHex } from "@/lib/colors";
import { cn } from "@/lib/utils";

export type ShopVariant = { id: string; size: string; color: string; available: number };

// The first color that can be bought
export function firstColor(variants: ShopVariant[]) {
  return (variants.find((variant) => variant.available > 0) ?? variants[0])?.color;
}

type Props = {
  variants: ShopVariant[];
  // Kept outside, because the background around the product follows the color
  color: string;
  onColorChange: (color: string) => void;
};

export function VariantPicker({ variants, color, onColorChange }: Props) {
  const colors = [...new Set(variants.map((variant) => variant.color))];
  const [size, setSize] = useState("");
  const [asked, setAsked] = useState(false);
  const sizes = variants.filter((variant) => variant.color === color);
  const selected = sizes.find((variant) => variant.size === size && variant.available > 0);
  const soldOut = sizes.every((variant) => variant.available === 0);
  const inCart = useCart().find((item) => item.id === selected?.id)?.quantity ?? 0;
  const allInCart = selected !== undefined && inCart >= selected.available;

  function addToCart() {
    if (selected) updateCart((items) => addItem(items, selected.id, selected.available));
    else setAsked(true);
  }

  return (
    <div className="flex flex-col gap-5">
      <fieldset>
        <legend className="mb-2.5 font-medium">Колір: {color}</legend>
        <div className="flex flex-wrap gap-2.5">
          {colors.map((value) => (
            <ColorOption
              key={value}
              value={value}
              checked={value === color}
              onSelect={onColorChange}
            />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2.5 font-medium">Розмір</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((variant) => (
            <label
              key={variant.id}
              className={cn(
                "flex h-12 min-w-12 cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-ink px-3 font-medium",
                "has-checked:bg-ink has-checked:text-white",
                "has-focus-visible:ring-3 has-focus-visible:ring-ink/40",
                variant.available === 0 &&
                  "cursor-not-allowed border-ink/30 text-ink/60 line-through",
              )}
            >
              <input
                type="radio"
                name="size"
                value={variant.size}
                checked={variant === selected}
                disabled={variant.available === 0}
                onChange={() => setSize(variant.size)}
                className="sr-only"
              />
              {variant.size}
              {variant.available === 0 && <span className="sr-only">, немає в наявності</span>}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-2.5">
        <Button
          size="lg"
          className="h-14 rounded-2xl bg-ink text-base text-white hover:bg-ink/85"
          disabled={soldOut || allInCart}
          onClick={addToCart}
        >
          Додати в кошик
        </Button>
        <p role="status" className="min-h-6">
          {inCart > 0 ? (
            <>
              У кошику: {inCart} шт.{allInCart && " Більше додати не можна."}{" "}
              <Link href="/cart" className="underline underline-offset-4">
                Перейти до кошика
              </Link>
            </>
          ) : (
            availabilityText(soldOut, asked, selected)
          )}
        </p>
      </div>
    </div>
  );
}

function availabilityText(soldOut: boolean, asked: boolean, selected?: ShopVariant) {
  if (soldOut) return "Цього кольору немає в наявності.";
  if (!selected) return asked ? "Спершу виберіть розмір." : "";
  return selected.available <= 3 ? `Залишилось лише ${selected.available} шт.` : "Є в наявності.";
}

type ColorOptionProps = { value: string; checked: boolean; onSelect: (value: string) => void };

// A circle for colors we know, the name for all others
function ColorOption({ value, checked, onSelect }: ColorOptionProps) {
  const hex = colorHex(value);
  return (
    <label
      title={value}
      className={cn(
        "flex h-11 cursor-pointer items-center justify-center rounded-full ring-ink",
        "has-checked:ring-2 has-focus-visible:ring-4 has-focus-visible:ring-ink/50",
        hex ? "w-11" : "border border-ink px-4",
      )}
    >
      <input
        type="radio"
        name="color"
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      {hex ? (
        <>
          <span className="sr-only">{value}</span>
          <span
            aria-hidden="true"
            className="size-8.5 rounded-full border border-black/20"
            style={{ backgroundColor: hex }}
          />
        </>
      ) : (
        value
      )}
    </label>
  );
}
