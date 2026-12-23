import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { colorTint } from "@/lib/colors";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
import { ColorDot } from "./color-dot";
import { FavoriteButton } from "./favorite-button";
import { ProductPhoto } from "./product-photo";

type Props = {
  products: ProductCardData[];
  // Drawings use one of these colors if the product has it
  preferColors?: string[];
  // Four in a row on wide screens, for pages without filters at the side
  wide?: boolean;
};

export function ProductGrid({ products, preferColors = [], wide }: Props) {
  return (
    <ul className={cn("grid grid-cols-2 gap-3 md:grid-cols-3", wide && "lg:grid-cols-4")}>
      {products.map((product) => {
        const color =
          product.colors.find((value) => preferColors.includes(value)) ?? product.colors[0];
        return (
          <li key={product.id} className="relative">
            <Link
              href={`/products/${product.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-3xl bg-tile outline-none focus-visible:ring-3 focus-visible:ring-ink"
              style={{ backgroundColor: colorTint(color) }}
            >
              <ProductPhoto
                url={product.photo}
                name={product.name}
                color={color}
                sizes="(min-width: 1024px) 340px, 50vw"
                className="rounded-none"
              />
              {product.isNew && (
                <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-1 text-xs font-medium">
                  Новинка
                </span>
              )}
              <span className="flex flex-1 flex-col gap-1 p-4">
                {product.brand && <span className="text-xs text-ink/75">{product.brand}</span>}
                <span className="font-medium break-words underline-offset-4 group-hover:underline">
                  {product.name}
                </span>
                <span className="tabular-nums">{formatPrice(product.price)}</span>
                {product.sizes.length === 0 ? (
                  <span className="text-sm text-ink/75">Немає в наявності</span>
                ) : (
                  <>
                    <span className="text-sm text-ink/75">
                      <span className="sr-only">Розміри: </span>
                      {product.sizes.join(" · ")}
                    </span>
                    <span className="mt-auto flex flex-wrap gap-1.5 pt-2">
                      <span className="sr-only">Кольори: {product.colors.join(", ")}</span>
                      {product.colors.map((value) => (
                        <ColorDot key={value} name={value} />
                      ))}
                    </span>
                  </>
                )}
              </span>
            </Link>
            <FavoriteButton
              id={product.id}
              name={product.name}
              className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2"
            />
          </li>
        );
      })}
    </ul>
  );
}
