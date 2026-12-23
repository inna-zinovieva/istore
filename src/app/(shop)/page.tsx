import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductGrid } from "@/components/shop/product-grid";
import { ProductPhoto } from "@/components/shop/product-photo";
import { LoadingText } from "@/components/shop/skeletons";
import { getCategoryTiles, getNewProducts, getShowcase } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-filters";
import { Showcase } from "./showcase";
import { ShowcaseFrame } from "./showcase-frame";

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">Istore: спортивний одяг для тренувань і щодня</h1>
      <Suspense
        fallback={
          <ShowcaseFrame>
            <LoadingText />
          </ShowcaseFrame>
        }
      >
        <Home />
      </Suspense>
    </>
  );
}

async function Home() {
  await connection();
  const [showcase, products, categories] = await Promise.all([
    getShowcase(),
    getNewProducts(),
    getCategoryTiles(),
  ]);
  if (products.length === 0) return <p>Товари скоро з’являться.</p>;

  return (
    <>
      {showcase.length > 0 && <Showcase products={showcase} />}
      <nav aria-label="Категорії" className="flex flex-col py-14 lg:py-18">
        {categories.map(({ name, slug, product }) => (
          <Link
            key={slug}
            href={catalogHref({ category: slug })}
            className="group flex items-center justify-between gap-4 border-b py-3 font-heading text-3xl leading-tight font-medium outline-none focus-visible:ring-3 focus-visible:ring-ink sm:text-5xl lg:text-[4.25rem]"
          >
            <span className="min-w-0 break-words underline-offset-8 group-hover:underline">
              {name}
            </span>
            <ProductPhoto
              url={product.photo}
              name={product.name}
              color={product.colors[0]}
              sizes="96px"
              className="w-20 shrink-0 transition-transform group-hover:-translate-x-2 motion-reduce:transition-none sm:w-24"
            />
          </Link>
        ))}
      </nav>
      <section className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-heading text-4xl leading-none font-medium">Новинки</h2>
          <Link href="/catalog" className="py-2 underline underline-offset-4">
            Усі товари
          </Link>
        </div>
        <ProductGrid wide products={products} />
      </section>
    </>
  );
}
