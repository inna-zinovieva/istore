import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { ProductPhoto } from "./product-photo";

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">
      {products.map((product) => (
        <li key={product.id}>
          <Link href={`/products/${product.slug}`} className="group flex flex-col gap-1">
            <ProductPhoto
              url={product.images[0]?.url}
              sizes="(min-width: 1024px) 320px, 50vw"
              className="mb-2"
            />
            {product.brand && <span className="text-xs text-muted-foreground">{product.brand}</span>}
            <span className="font-medium break-words underline-offset-4 group-hover:underline">
              {product.name}
            </span>
            <span className="tabular-nums">{formatPrice(product.price)}</span>
            {product.variants.length === 0 && (
              <span className="text-sm text-muted-foreground">Немає в наявності</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
