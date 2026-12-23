"use client";

import { useState } from "react";
import { firstColor, VariantPicker, type ShopVariant } from "@/components/shop/variant-picker";
import { Gallery } from "./gallery";

type Props = {
  name: string;
  photos: { url: string }[];
  variants: ShopVariant[];
  heading: React.ReactNode;
  children: React.ReactNode;
};

// The picture and the choice of color belong together: one follows the other.
export function ProductStage({ name, photos, variants, heading, children }: Props) {
  const [color, setColor] = useState(() => firstColor(variants));
  return (
    <article className="grid gap-8 md:grid-cols-2 lg:gap-14">
      <Gallery photos={photos} name={name} color={color} />
      <div className="flex min-w-0 flex-col gap-7 lg:max-w-lg">
        {heading}
        {color ? (
          <VariantPicker variants={variants} color={color} onColorChange={setColor} />
        ) : (
          <p className="text-muted-foreground">Немає в наявності.</p>
        )}
        {children}
      </div>
    </article>
  );
}
