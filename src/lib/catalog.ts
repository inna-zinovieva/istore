import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { MAX_QUANTITY } from "@/lib/cart";
import type { CatalogFilters } from "@/lib/catalog-filters";
import { db } from "@/lib/db";
import { compareSizes } from "@/lib/sizes";

// Shoppers only ever see published products. Every shop query starts from this.
export const published = { status: "ACTIVE" } satisfies Prisma.ProductWhereInput;

const PAGE_SIZE = 24;

// The main photo comes first
const byPosition = [{ position: "asc" }, { id: "asc" }] satisfies Prisma.ProductImageOrderByWithRelationInput[];
const mainPhoto = { orderBy: byPosition, take: 1, select: { url: true } };

const card = {
  id: true,
  name: true,
  slug: true,
  brand: true,
  price: true,
  createdAt: true,
  images: mainPhoto,
  variants: { where: { stock: { gt: 0 } }, select: { size: true, color: true } },
} satisfies Prisma.ProductSelect;

const NEW_FOR_MS = 14 * 24 * 60 * 60 * 1000;

function toCard({ images, variants, createdAt, ...product }: Prisma.ProductGetPayload<{ select: typeof card }>) {
  return {
    ...product,
    photo: images[0]?.url,
    isNew: Date.now() - createdAt.getTime() < NEW_FOR_MS,
    // Only what is in stock
    sizes: [...new Set(variants.map(({ size }) => size))].sort(compareSizes),
    colors: [...new Set(variants.map(({ color }) => color))].sort((a, b) => a.localeCompare(b, "uk")),
  };
}

export type ProductCardData = ReturnType<typeof toCard>;

export async function getNewProducts() {
  const products = await db.product.findMany({
    where: published,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: 6,
    select: card,
  });
  return products.map(toCard);
}

export const getShopCategories = cache(() =>
  db.category.findMany({
    where: { products: { some: published } },
    orderBy: { name: "asc" },
    select: { name: true, slug: true },
  }),
);

export async function getFilterOptions() {
  const where = { product: published };
  const [categories, sizes, colors] = await Promise.all([
    getShopCategories(),
    db.productVariant.findMany({ where, distinct: ["size"], select: { size: true } }),
    db.productVariant.findMany({ where, distinct: ["color"], select: { color: true } }),
  ]);
  return {
    categories,
    sizes: sizes.map(({ size }) => size).sort(compareSizes),
    colors: colors.map(({ color }) => color).sort((a, b) => a.localeCompare(b, "uk")),
  };
}

const orders = {
  new: { createdAt: "desc" },
  cheap: { price: "asc" },
  expensive: { price: "desc" },
} satisfies Record<CatalogFilters["sort"], Prisma.ProductOrderByWithRelationInput>;

export async function findProducts(filters: CatalogFilters) {
  const { category, sizes, colors, minPrice, maxPrice } = filters;
  const where: Prisma.ProductWhereInput = {
    ...published,
    category: category ? { slug: category } : undefined,
    price: { gte: minPrice ?? undefined, lte: maxPrice ?? undefined },
    // The chosen size has to be in stock in the chosen color.
    variants:
      sizes.length || colors.length
        ? {
            some: {
              stock: { gt: 0 },
              size: sizes.length ? { in: sizes } : undefined,
              color: colors.length ? { in: colors } : undefined,
            },
          }
        : undefined,
  };
  const [total, products] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      orderBy: [orders[filters.sort], { id: "asc" }],
      skip: (filters.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: card,
    }),
  ]);
  return { total, products: products.map(toCard), pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

// Shoppers see availability only up to MAX_QUANTITY, not the full stock.
export const getProduct = cache(async (slug: string) => {
  // Ask the database only for real visits, not while Next.js prepares a page in advance
  await connection();
  const product = await db.product.findFirst({
    where: { ...published, slug },
    select: {
      id: true,
      name: true,
      brand: true,
      description: true,
      price: true,
      category: { select: { name: true, slug: true } },
      images: { orderBy: byPosition, select: { url: true } },
      variants: { select: { id: true, size: true, color: true, stock: true } },
    },
  });
  if (!product) return null;
  return {
    ...product,
    variants: product.variants
      .map(({ stock, ...variant }) => ({ ...variant, available: Math.min(stock, MAX_QUANTITY) }))
      .sort((a, b) => a.color.localeCompare(b.color, "uk") || compareSizes(a.size, b.size)),
  };
});

// Cards for the given products. Unpublished or deleted ones are left out.
export async function getProductCards(ids: string[]) {
  const products = await db.product.findMany({
    where: { ...published, id: { in: ids } },
    select: card,
  });
  return products.map(toCard);
}

// Current details for the variants in a cart. Unpublished or deleted ones are left out.
export async function getCartVariants(ids: string[]) {
  const variants = await db.productVariant.findMany({
    where: { id: { in: ids }, product: published },
    select: {
      id: true,
      size: true,
      color: true,
      stock: true,
      product: { select: { name: true, slug: true, price: true, images: mainPhoto } },
    },
  });
  return variants.map(({ stock, ...variant }) => ({
    ...variant,
    available: Math.min(stock, MAX_QUANTITY),
  }));
}

export type CartVariant = Awaited<ReturnType<typeof getCartVariants>>[number];
