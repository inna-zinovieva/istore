import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FavoriteButton } from "@/components/shop/favorite-button";
import { ProductSkeleton } from "@/components/shop/skeletons";
import { getProduct } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-filters";
import { formatPrice } from "@/lib/money";
import { photoAtWidth } from "@/lib/photo-url";
import { cancelUnpaidOrdersLater } from "@/lib/payments";
import { Gallery } from "./gallery";
import { VariantPicker } from "./variant-picker";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Товар не знайдено | Istore" };
  return {
    title: `${product.name} | Istore`,
    description: product.description.slice(0, 160) || undefined,
    openGraph: product.images[0] && { images: [photoAtWidth(product.images[0].url, 1080)] },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: Props) {
  const { slug } = await params;
  await cancelUnpaidOrdersLater();
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <article className="grid gap-8 md:grid-cols-2">
      <Gallery
        key={slug}
        photos={product.images}
        name={product.name}
        color={product.variants[0]?.color}
      />
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Link
            href={catalogHref({ category: product.category.slug })}
            className="self-start text-sm text-muted-foreground hover:text-foreground"
          >
            {product.category.name}
          </Link>
          <h1 className="font-heading text-5xl leading-none font-extrabold break-words">{product.name}</h1>
          {product.brand && <p className="text-muted-foreground">{product.brand}</p>}
          <p className="text-2xl font-semibold tabular-nums">{formatPrice(product.price)}</p>
        </div>
        {product.variants.length > 0 ? (
          <VariantPicker key={slug} variants={product.variants} />
        ) : (
          <p className="text-muted-foreground">Немає в наявності.</p>
        )}
        <FavoriteButton withText id={product.id} name={product.name} />
        {product.description && (
          <section className="flex flex-col gap-2 border-t pt-6">
            <h2 className="font-semibold">Опис</h2>
            <p className="break-words whitespace-pre-line">{product.description}</p>
          </section>
        )}
      </div>
    </article>
  );
}
