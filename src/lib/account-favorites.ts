import "server-only";
import { published } from "@/lib/catalog";
import { db } from "@/lib/db";
import { MAX_FAVORITES } from "@/lib/favorites";

const latestFirst = [{ createdAt: "desc" as const }, { productId: "asc" as const }];

export async function getFavoriteIds(userId: string) {
  const rows = await db.favorite.findMany({
    where: { userId },
    orderBy: latestFirst,
    take: MAX_FAVORITES,
    select: { productId: true },
  });
  return rows.map(({ productId }) => productId);
}

// The first id is the latest one.
export async function addFavorites(userId: string, ids: string[]) {
  const products = await db.product.findMany({
    where: { ...published, id: { in: ids } },
    select: { id: true },
  });
  const known = new Set(products.map(({ id }) => id));
  const now = Date.now();
  await db.favorite.createMany({
    data: ids
      .filter((id) => known.has(id))
      .map((productId, index) => ({ userId, productId, createdAt: new Date(now - index) })),
    skipDuplicates: true,
  });
  const extra = await db.favorite.findMany({
    where: { userId },
    orderBy: latestFirst,
    skip: MAX_FAVORITES,
    select: { productId: true },
  });
  if (extra.length > 0) await removeFavorites(userId, extra.map(({ productId }) => productId));
}

export async function removeFavorites(userId: string, ids: string[]) {
  await db.favorite.deleteMany({ where: { userId, productId: { in: ids } } });
}
