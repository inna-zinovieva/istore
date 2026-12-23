"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductGrid } from "@/components/shop/product-grid";
import { GridSkeleton } from "@/components/shop/skeletons";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import type { ProductCardData } from "@/lib/catalog";
import { useInBrowser } from "@/lib/use-in-browser";
import { removeSaved, useFavorites } from "@/lib/favorites-store";

export function FavoritesView() {
  const ids = useFavorites();
  const inBrowser = useInBrowser();
  const { data: session } = authClient.useSession();
  const [cards, setCards] = useState<Map<string, ProductCardData | null>>(new Map());
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Removing a favorite needs no new request, because its data is already here
  const missing = ids.filter((id) => !cards.has(id)).join(",");

  useEffect(() => {
    if (!missing) return;
    const controller = new AbortController();
    fetch(`/api/favorites?ids=${missing}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        const list: ProductCardData[] = await response.json();
        const found = new Map(list.map((card) => [card.id, card]));
        // null marks a product that is no longer sold
        setCards((old) => new Map([...old, ...missing.split(",").map((id) => [id, found.get(id) ?? null] as const)]));
        setFailed(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [missing, attempt]);

  if (!inBrowser) return <GridSkeleton wide />;
  if (ids.length === 0) {
    return (
      <p>
        Тут поки порожньо. Натисніть на серце біля товару, щоб зберегти його.{" "}
        <Link href="/catalog" className="underline underline-offset-4">
          Перейти до каталогу
        </Link>
      </p>
    );
  }
  if (missing && failed) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>Не вдалося завантажити обране.</p>
        <Button variant="outline" onClick={() => setAttempt((n) => n + 1)}>
          Спробувати ще раз
        </Button>
      </div>
    );
  }
  if (missing) return <GridSkeleton wide />;

  const products = ids.flatMap((id) => cards.get(id) ?? []);
  const gone = ids.filter((id) => !cards.get(id));
  return (
    <>
      {gone.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-tile p-4 text-sm">
          <p>Збережені товари, яких зараз немає в продажу: {gone.length}.</p>
          <Button
            variant="outline"
            onClick={() => removeSaved(gone)}
          >
            Прибрати їх
          </Button>
        </div>
      )}
      <ProductGrid wide products={products} />
      {session ? (
        <p className="text-sm text-muted-foreground">Обране збережено у вашому акаунті.</p>
      ) : (
        <p className="text-sm text-muted-foreground">
          Обране зберігається лише в цьому браузері.{" "}
          <Link href="/account/login?next=/favorites" className="underline underline-offset-4">
            Увійдіть
          </Link>
          , щоб бачити його на всіх пристроях.
        </p>
      )}
    </>
  );
}
