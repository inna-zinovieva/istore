import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductGrid } from "@/components/shop/product-grid";
import { buttonVariants } from "@/components/ui/button";
import { getNewProducts, getShopCategories } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-filters";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col items-start gap-4 py-8">
        <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Спортивний одяг для тренувань і щодня
        </h1>
        <Link href="/catalog" className={buttonVariants({ size: "lg" })}>
          Перейти до каталогу
        </Link>
      </section>
      <Suspense fallback={<p className="text-muted-foreground">Завантаження…</p>}>
        <NewProducts />
      </Suspense>
    </div>
  );
}

async function NewProducts() {
  await connection();
  const [products, categories] = await Promise.all([getNewProducts(), getShopCategories()]);
  if (products.length === 0) {
    return <p className="text-muted-foreground">Товари скоро з’являться.</p>;
  }
  return (
    <>
      <nav aria-label="Категорії" className="flex flex-wrap gap-2">
        {categories.map(({ name, slug }) => (
          <Link
            key={slug}
            href={catalogHref({ category: slug })}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            {name}
          </Link>
        ))}
      </nav>
      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-semibold tracking-tight">Новинки</h2>
        <ProductGrid products={products} />
      </section>
    </>
  );
}
