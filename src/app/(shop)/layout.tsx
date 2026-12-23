import Link from "next/link";
import { AccountLink } from "@/components/shop/account-link";
import { CartLink } from "@/components/shop/cart-link";
import { FavoritesLink } from "@/components/shop/favorites-link";
import { FavoritesSync } from "@/components/shop/favorites-sync";
import { audiences } from "@/lib/audiences";
import { catalogHref } from "@/lib/catalog-filters";

const width = "mx-auto w-full max-w-[90rem] px-4 sm:px-6 lg:px-10";
const navLink = "py-2.5 underline-offset-4 hover:underline";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    // --header is used by the home page, whose color starts behind the header
    <div className="flex flex-1 flex-col overflow-x-clip [--header:7.25rem] sm:[--header:5rem]">
      <FavoritesSync />
      <header className="relative z-10 h-(--header)">
        <div
          className={`${width} flex h-full flex-wrap content-center items-center justify-between gap-x-6`}
        >
          <Link href="/" className="font-heading text-3xl leading-none font-semibold">
            istore
          </Link>
          {/* A second row on phones, the middle of the header on wide screens */}
          <nav
            aria-label="Каталог"
            className="order-last flex w-full gap-7 sm:order-none sm:w-auto"
          >
            {audiences.map(({ slug, name }) => (
              <Link key={slug} href={catalogHref({ audience: slug })} className={navLink}>
                {name}
              </Link>
            ))}
            <Link href="/catalog" className={navLink}>
              Каталог
            </Link>
          </nav>
          <div className="flex items-center">
            <FavoritesLink />
            <AccountLink />
            <CartLink />
          </div>
        </div>
      </header>
      <main className={`${width} flex-1 pt-4 pb-16`}>{children}</main>
      <footer className="bg-ink text-white">
        <div className={`${width} grid gap-8 py-14 sm:grid-cols-3`}>
          <p className="font-heading text-5xl leading-none font-semibold">istore</p>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-semibold">Доставка</h2>
            <p className="text-white/75">
              Новою поштою у відділення, поштомат або кур’єром. Оплачується окремо.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-semibold">Оплата</h2>
            <p className="text-white/75">
              Онлайн на сторінці monobank, протягом години після замовлення.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
