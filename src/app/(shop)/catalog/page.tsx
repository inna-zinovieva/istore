import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid } from "@/components/shop/product-grid";
import { GridSkeleton } from "@/components/shop/skeletons";
import { buttonVariants } from "@/components/ui/button";
import { findProducts, getFilterOptions } from "@/lib/catalog";
import {
  catalogHref,
  parseFilters,
  type CatalogFilters,
  type SearchParams,
} from "@/lib/catalog-filters";
import { cancelUnpaidOrdersLater } from "@/lib/payments";
import { cn } from "@/lib/utils";
import { ActiveFilters } from "./active-filters";
import { Filters } from "./filters";

export const metadata: Metadata = { title: "Каталог | Istore" };

type Props = { searchParams: Promise<SearchParams> };

export default function CatalogPage({ searchParams }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-5xl leading-none font-extrabold uppercase">Каталог</h1>
      <Suspense fallback={<GridSkeleton />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Catalog({ searchParams }: Props) {
  const filters = parseFilters(await searchParams);
  await cancelUnpaidOrdersLater();
  const [options, { total, products, pages }] = await Promise.all([
    getFilterOptions(),
    findProducts(filters),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <CategoryLinks filters={filters} categories={options.categories} />
      <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
        <Filters filters={filters} options={options} />
        <section aria-label="Товари" className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <p role="status" className="text-sm text-muted-foreground">
              Знайдено товарів: {total}
            </p>
            <ActiveFilters filters={filters} />
          </div>
          {products.length > 0 ? (
            <ProductGrid products={products} preferColors={filters.colors} />
          ) : (
            <p>
              Тут нічого немає.{" "}
              <Link href="/catalog" className="underline underline-offset-4">
                Показати всі товари
              </Link>
            </p>
          )}
          {pages > 1 && (
            <nav aria-label="Сторінки" className="flex items-center justify-center gap-4">
              {filters.page > 1 && (
                <Link
                  href={catalogHref({ ...filters, page: Math.min(filters.page - 1, pages) })}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Назад
                </Link>
              )}
              <span className="text-sm">
                {filters.page} з {pages}
              </span>
              {filters.page < pages && (
                <Link
                  href={catalogHref({ ...filters, page: filters.page + 1 })}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Далі
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

type CategoryLinksProps = {
  filters: CatalogFilters;
  categories: { name: string; slug: string }[];
};

function CategoryLinks({ filters, categories }: CategoryLinksProps) {
  if (categories.length === 0) return null;
  return (
    <nav
      aria-label="Категорії"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {[{ name: "Усі", slug: "" }, ...categories].map(({ name, slug }) => (
        <Link
          key={slug}
          href={catalogHref({ ...filters, category: slug, page: 1 })}
          aria-current={slug === filters.category ? "page" : undefined}
          className={cn(
            "flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium hover:bg-tile",
            "aria-[current=page]:border-track aria-[current=page]:bg-track aria-[current=page]:text-white",
          )}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
