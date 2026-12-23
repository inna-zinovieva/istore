import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { ColorDot } from "./color-dot";
import { FavoriteButton } from "./favorite-button";
import { ProductPhoto } from "./product-photo";

type Props = {
  products: ProductCardData[];
  // Drawings use one of these colors if the product has it
  preferColors?: string[];
};

export function ProductGrid({ products, preferColors = [] }: Props) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3">
      {products.map((product) => (
        <li key={product.id} className="relative">
          <Link href={`/products/${product.slug}`} className="group flex flex-col gap-1">
            <div className="relative mb-2">
              <ProductPhoto
                url={product.photo}
                name={product.name}
                color={product.colors.find((color) => preferColors.includes(color)) ?? product.colors[0]}
                sizes="(min-width: 1024px) 320px, 50vw"
              />
              {product.isNew && (
                <span className="absolute top-2 left-2 rounded-sm bg-track px-2 py-0.5 text-xs font-semibold text-white">
                  Новинка
                </span>
              )}
            </div>
            {product.brand && <span className="text-xs text-muted-foreground">{product.brand}</span>}
            <span className="font-medium break-words underline-offset-4 group-hover:underline">
              {product.name}
            </span>
            <span className="text-lg font-semibold tabular-nums">{formatPrice(product.price)}</span>
            {product.sizes.length === 0 ? (
              <span className="text-sm text-muted-foreground">Немає в наявності</span>
            ) : (
              <>
                <span className="text-sm text-muted-foreground">
                  <span className="sr-only">Розміри: </span>
                  {product.sizes.join(" · ")}
                </span>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  <span className="sr-only">Кольори: {product.colors.join(", ")}</span>
                  {product.colors.map((color) => (
                    <ColorDot key={color} name={color} />
                  ))}
                </span>
              </>
            )}
          </Link>
          <FavoriteButton id={product.id} name={product.name} className="absolute top-2 right-2" />
        </li>
      ))}
    </ul>
  );
}
