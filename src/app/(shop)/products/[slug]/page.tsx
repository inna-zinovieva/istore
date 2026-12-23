import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FavoriteButton } from "@/components/shop/favorite-button";
import { ProductSkeleton } from "@/components/shop/skeletons";
import { audiences } from "@/lib/audiences";
import { getProduct } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-filters";
import { formatPrice } from "@/lib/money";
import { photoAtWidth } from "@/lib/photo-url";
import { cancelUnpaidOrdersLater } from "@/lib/payments";
import { ProductStage } from "./product-stage";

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
  const sections = audiences.filter(({ value }) => product.audiences.includes(value));

  return (
    <ProductStage
      key={slug}
      name={product.name}
      photos={product.images}
      variants={product.variants}
      heading={
        <div className="flex flex-col gap-3">
          <nav aria-label="Розділи" className="flex flex-wrap gap-x-4 text-muted-foreground">
            {sections.map(({ slug, name }) => (
              <SectionLink key={slug} href={catalogHref({ audience: slug })}>
                {name}
              </SectionLink>
            ))}
            <SectionLink
              href={catalogHref({
                // From a men's product to the same clothes for men
                audience: sections.length === 1 ? sections[0].slug : "",
                category: product.category.slug,
              })}
            >
              {product.category.name}
            </SectionLink>
          </nav>
          <h1 className="font-heading text-5xl leading-none font-medium text-balance break-words lg:text-6xl">
            {product.name}
          </h1>
          {product.brand && <p className="text-muted-foreground">{product.brand}</p>}
          <p className="text-2xl tabular-nums">{formatPrice(product.price)}</p>
        </div>
      }
    >
      <FavoriteButton withText id={product.id} name={product.name} />
      {product.description && (
        <section className="flex flex-col gap-2 border-t pt-6">
          <h2 className="font-semibold">Опис</h2>
          <p className="break-words whitespace-pre-line">{product.description}</p>
        </section>
      )}
    </ProductStage>
  );
}

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="underline-offset-4 hover:text-foreground hover:underline">
      {children}
    </Link>
  );
}
