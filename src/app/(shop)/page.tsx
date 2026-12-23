import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Garment } from "@/components/shop/garment";
import { ProductGrid } from "@/components/shop/product-grid";
import { GridSkeleton } from "@/components/shop/skeletons";
import { TrackLanes } from "@/components/shop/track-lanes";
import { getNewProducts, getShopCategories } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-filters";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-14">
      <section className="relative -mx-4 -mt-8 overflow-hidden bg-track text-white sm:mx-0 sm:mt-0 sm:rounded-xl">
        <TrackLanes className="absolute inset-y-0 right-0 h-full w-full opacity-35 lg:w-[46%] lg:overflow-visible lg:opacity-100" />
        <div className="relative flex min-h-96 flex-col items-start justify-end gap-6 p-6 sm:p-10 md:max-w-[54%]">
          <h1 className="font-heading text-5xl leading-[0.95] font-extrabold text-balance uppercase sm:text-6xl lg:text-7xl">
            Спортивний одяг для тренувань і щодня
          </h1>
          <Link
            href="/catalog"
            className="flex h-12 items-center rounded-lg bg-white px-6 font-semibold text-ink outline-offset-4 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-white"
          >
            Перейти до каталогу
          </Link>
        </div>
      </section>
      <Suspense fallback={<GridSkeleton />}>
        <Showcase />
      </Suspense>
    </div>
  );
}

async function Showcase() {
  await connection();
  const [products, categories] = await Promise.all([getNewProducts(), getShopCategories()]);
  if (products.length === 0) {
    return <p className="text-muted-foreground">Товари скоро з’являться.</p>;
  }
  return (
    <>
      <nav aria-label="Категорії" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {categories.map(({ name, slug }) => (
          <Link
            key={slug}
            href={catalogHref({ category: slug })}
            className="group relative flex h-36 items-end overflow-hidden rounded-xl bg-tile p-4 sm:h-44"
          >
            <Garment
              name={name}
              className="absolute top-2 right-0 size-20 text-ink transition-transform group-hover:-translate-x-1 motion-reduce:transition-none sm:size-28"
            />
            <span className="relative font-heading text-2xl leading-none font-bold underline-offset-4 group-hover:underline sm:text-3xl">
              {name}
            </span>
          </Link>
        ))}
      </nav>
      <section className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-heading text-5xl leading-none font-extrabold uppercase">Новинки</h2>
          <Link href="/catalog" className="text-sm font-medium underline underline-offset-4">
            Усі товари
          </Link>
        </div>
        <ProductGrid products={products} />
      </section>
    </>
  );
}
