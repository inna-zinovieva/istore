import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductGrid } from "@/components/shop/product-grid";
import { ProductPhoto } from "@/components/shop/product-photo";
import { LoadingText } from "@/components/shop/skeletons";
import { getSections, getNewProducts, getShowcase } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalog-filters";
import { colorTint } from "@/lib/colors";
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
  const [showcase, products, sections] = await Promise.all([
    getShowcase(),
    getNewProducts(),
    getSections(),
  ]);
  if (products.length === 0) return <p>Товари скоро з’являться.</p>;

  return (
    <>
      {showcase.length > 0 && <Showcase products={showcase} />}
      <nav aria-label="Розділи магазину" className="grid gap-3 py-12 md:grid-cols-2 lg:py-16">
        {sections.map((section) => (
          <Section key={section.slug} {...section} />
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

function Section({
  slug,
  name,
  categories,
  product,
}: Awaited<ReturnType<typeof getSections>>[number]) {
  const color = product.colors[0];
  return (
    <div
      className="flex min-w-0 justify-between gap-4 rounded-3xl bg-tile p-6 lg:p-10"
      style={{ backgroundColor: colorTint(color) }}
    >
      <div className="flex min-w-0 flex-col gap-5 lg:gap-8">
        <h2 className="font-heading text-4xl leading-none font-medium lg:text-6xl">
          <Link
            href={catalogHref({ audience: slug })}
            className="underline-offset-8 hover:underline"
          >
            {name}
          </Link>
        </h2>
        <ul className="flex flex-col lg:text-lg">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                href={catalogHref({ audience: slug, category: category.slug })}
                className="inline-block py-1.5 break-words underline-offset-4 hover:underline"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <ProductPhoto
        url={product.photo}
        name={product.name}
        color={color}
        sizes="(min-width: 1024px) 256px, 128px"
        className="w-28 shrink-0 self-end sm:w-40 lg:w-64"
      />
    </div>
  );
}
