import Link from "next/link";
import { AccountLink } from "@/components/shop/account-link";
import { CartLink } from "@/components/shop/cart-link";
import { FavoritesLink } from "@/components/shop/favorites-link";
import { FavoritesSync } from "@/components/shop/favorites-sync";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <FavoritesSync />
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="font-heading text-4xl leading-none font-extrabold uppercase">
            Istore
          </Link>
          <nav aria-label="Магазин" className="flex items-center gap-4 text-sm font-medium sm:gap-8">
            <Link href="/catalog" className="underline-offset-4 hover:underline">
              Каталог
            </Link>
            <FavoritesLink />
            <AccountLink />
            <CartLink />
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <footer className="mt-12 bg-ink text-sm text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
          <div className="flex flex-col items-start gap-2">
            <p className="font-heading text-4xl leading-none font-extrabold uppercase">Istore</p>
            <p className="text-white/75">Спортивний одяг</p>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-semibold">Доставка</h2>
            <p className="text-white/75">
              Новою поштою у відділення, поштомат або кур’єром. Оплачується окремо.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-semibold">Оплата</h2>
            <p className="text-white/75">Онлайн на сторінці monobank, протягом години після замовлення.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
