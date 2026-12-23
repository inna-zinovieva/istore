import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid } from "@/components/shop/product-grid";
import { buttonVariants } from "@/components/ui/button";
import { findProducts, getFilterOptions } from "@/lib/catalog";
import { catalogHref, parseFilters, type SearchParams } from "@/lib/catalog-filters";
import { cancelUnpaidOrdersLater } from "@/lib/payments";
import { cn } from "@/lib/utils";
import { Filters } from "./filters";

export const metadata: Metadata = { title: "Каталог | Istore" };

type Props = { searchParams: Promise<SearchParams> };

export default function CatalogPage({ searchParams }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold tracking-tight">Каталог</h1>
      <Suspense fallback={<p className="text-muted-foreground">Завантаження…</p>}>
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
    <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
      <Filters filters={filters} options={options} />
      <section aria-label="Товари" className="flex min-w-0 flex-col gap-6">
        <p role="status" className="text-sm text-muted-foreground">
          Знайдено товарів: {total}
        </p>
        {products.length > 0 ? (
          <ProductGrid products={products} />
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
  );
}
