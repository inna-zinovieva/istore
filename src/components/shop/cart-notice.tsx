import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { useCartDetails } from "@/lib/use-cart-details";

// What to show instead of the cart when it is empty, loading or failed to load.
export function cartNotice({ items, failed, loading, reload }: ReturnType<typeof useCartDetails>) {
  if (items.length === 0) {
    return (
      <p>
        У кошику порожньо.{" "}
        <Link href="/catalog" className="underline underline-offset-4">
          Перейти до каталогу
        </Link>
      </p>
    );
  }
  if (failed) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>Не вдалося завантажити кошик.</p>
        <Button variant="outline" onClick={reload}>
          Спробувати ще раз
        </Button>
      </div>
    );
  }
  return loading ? <p className="text-muted-foreground">Завантаження…</p> : null;
}
