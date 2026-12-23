import Link from "next/link";
import { CartLink } from "@/components/shop/cart-link";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 sm:px-6">
      <header className="flex items-center justify-between gap-4 border-b py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Istore
        </Link>
        <nav aria-label="Магазин" className="flex items-center gap-6 text-sm">
          <Link href="/catalog" className="hover:underline hover:underline-offset-4">
            Каталог
          </Link>
          <CartLink />
        </nav>
      </header>
      <main className="flex-1 py-8">{children}</main>
      <footer className="border-t py-6 text-sm text-muted-foreground">
        Istore. Спортивний одяг.
      </footer>
    </div>
  );
}
