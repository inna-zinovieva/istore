import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getShopCategories } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-filters";

const link = "shrink-0 py-2.5 underline-offset-4 hover:underline";

// A second row on phones, the middle of the header on wide screens.
export function CategoryNav() {
  return (
    <nav
      aria-label="Каталог"
      className="order-last flex w-full gap-6 overflow-x-auto [scrollbar-width:none] lg:order-none lg:w-auto lg:min-w-0"
    >
      <Link href="/catalog" className={link}>
        Каталог
      </Link>
      <Suspense>
        <Categories />
      </Suspense>
    </nav>
  );
}

async function Categories() {
  await connection();
  // The header is on every page, so a database problem must not break them all.
  const categories = await getShopCategories().catch(() => []);
  return categories.slice(0, 5).map(({ name, slug }) => (
    <Link key={slug} href={catalogHref({ category: slug })} className={link}>
      {name}
    </Link>
  ));
}
