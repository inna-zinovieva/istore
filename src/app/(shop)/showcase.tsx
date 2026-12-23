"use client";

import Link from "next/link";
import { useState } from "react";
import { Garment } from "@/components/shop/garment";
import { ProductPhoto } from "@/components/shop/product-photo";
import { firstColor, VariantPicker } from "@/components/shop/variant-picker";
import type { ShowcaseProduct } from "@/lib/catalog";
import { colorHex, colorTint } from "@/lib/colors";
import { formatPrice } from "@/lib/money";
import { ShowcaseFrame } from "./showcase-frame";

// One product at a time, ready to buy. The background follows its color.
export function Showcase({ products }: { products: ShowcaseProduct[] }) {
  const [index, setIndex] = useState(0);
  const product = products[index];
  const [color, setColor] = useState(firstColor(product.variants));

  function show(next: number) {
    setIndex(next);
    setColor(firstColor(products[next].variants));
  }

  return (
    <ShowcaseFrame background={colorTint(color)}>
      <div className="grid flex-1 items-end gap-x-10 gap-y-6 md:grid-cols-2 lg:grid-cols-[1fr_1.7fr_1fr]">
        <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-1 lg:pb-9">
          <h2 className="font-heading text-5xl leading-none font-medium text-balance break-words lg:text-6xl">
            <Link href={`/products/${product.slug}`} className="underline-offset-8 hover:underline">
              {product.name}
            </Link>
          </h2>
          <p className="text-2xl tabular-nums">{formatPrice(product.price)}</p>
        </div>
        <div className="flex h-88 justify-center self-center lg:h-[34rem]">
          {product.photo ? (
            <ProductPhoto
              url={product.photo}
              alt={product.name}
              sizes="(min-width: 1024px) 440px, 280px"
              eager
              className="h-full"
            />
          ) : (
            <div
              className="flex h-full text-ink/25"
              style={{ color: colorHex(color) ?? undefined }}
            >
              <Garment name={product.name} className="h-full" />
            </div>
          )}
        </div>
        <VariantPicker
          key={product.id}
          variants={product.variants}
          color={color}
          onColorChange={setColor}
        />
      </div>
      {products.length > 1 && (
        <div
          role="group"
          aria-label="Інші новинки"
          className="mt-8 grid grid-cols-2 gap-2.5 lg:grid-cols-4"
        >
          {products.map(({ id, name, photo, variants }, position) => (
            <button
              key={id}
              type="button"
              aria-pressed={position === index}
              onClick={() => show(position)}
              className="flex min-w-0 cursor-pointer items-center gap-3 rounded-2xl bg-white/45 p-2 text-left text-sm leading-tight outline-none hover:bg-white/70 focus-visible:ring-3 focus-visible:ring-ink aria-pressed:bg-white sm:text-base"
            >
              <ProductPhoto
                url={photo}
                name={name}
                color={firstColor(variants)}
                sizes="52px"
                className="w-12 shrink-0 rounded-xl"
              />
              <span className="min-w-0 break-words">{name}</span>
            </button>
          ))}
        </div>
      )}
    </ShowcaseFrame>
  );
}
