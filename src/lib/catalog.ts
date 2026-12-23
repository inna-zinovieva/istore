import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { audiences, findAudience } from "@/lib/audiences";
import { MAX_QUANTITY } from "@/lib/cart";
import type { CatalogFilters } from "@/lib/catalog-filters";
import { db } from "@/lib/db";
import { compareSizes } from "@/lib/sizes";

// Shoppers only ever see published products. Every shop query starts from this.
export const published = { status: "ACTIVE" } satisfies Prisma.ProductWhereInput;

const PAGE_SIZE = 24;

// The main photo comes first
const byPosition = [
  { position: "asc" },
  { id: "asc" },
] satisfies Prisma.ProductImageOrderByWithRelationInput[];
const newestFirst = [
  { createdAt: "desc" },
  { id: "asc" },
] satisfies Prisma.ProductOrderByWithRelationInput[];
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

function toCard({
  images,
  variants,
  createdAt,
  ...product
}: Prisma.ProductGetPayload<{ select: typeof card }>) {
  return {
    ...product,
    photo: images[0]?.url,
    isNew: Date.now() - createdAt.getTime() < NEW_FOR_MS,
    // Only what is in stock
    sizes: [...new Set(variants.map(({ size }) => size))].sort(compareSizes),
    colors: [...new Set(variants.map(({ color }) => color))].sort((a, b) =>
      a.localeCompare(b, "uk"),
    ),
  };
}

export type ProductCardData = ReturnType<typeof toCard>;

export async function getNewProducts() {
  const products = await db.product.findMany({
    where: published,
    orderBy: newestFirst,
    take: 8,
    select: card,
  });
  return products.map(toCard);
}

// Categories that exist in this section of the shop, with the sizes and colors
// of the chosen category: shoes and clothes have different sizes.
export async function getFilterOptions({ audience, category }: CatalogFilters) {
  const section = { ...published, ...inSection(audience) };
  const product = { ...section, category: category ? { slug: category } : undefined };
  const [categories, sizes, colors] = await Promise.all([
    getCategories(section),
    db.productVariant.findMany({ where: { product }, distinct: ["size"], select: { size: true } }),
    db.productVariant.findMany({
      where: { product },
      distinct: ["color"],
      select: { color: true },
    }),
  ]);
  return {
    categories,
    sizes: sizes.map(({ size }) => size).sort(compareSizes),
    colors: colors.map(({ color }) => color).sort((a, b) => a.localeCompare(b, "uk")),
  };
}

function inSection(slug: CatalogFilters["audience"]): Prisma.ProductWhereInput {
  const audience = findAudience(slug);
  return audience ? { audiences: { has: audience.value } } : {};
}

function getCategories(product: Prisma.ProductWhereInput) {
  return db.category.findMany({
    where: { products: { some: product } },
    orderBy: { name: "asc" },
    select: { name: true, slug: true },
  });
}

const orders = {
  new: { createdAt: "desc" },
  cheap: { price: "asc" },
  expensive: { price: "desc" },
} satisfies Record<CatalogFilters["sort"], Prisma.ProductOrderByWithRelationInput>;

export async function findProducts(filters: CatalogFilters) {
  const { audience, category, sizes, colors, minPrice, maxPrice } = filters;
  const where: Prisma.ProductWhereInput = {
    ...published,
    ...inSection(audience),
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
  return {
    total,
    products: products.map(toCard),
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

// The sections for the home page: their categories and a new product as a picture.
export async function getSections() {
  const sections = await Promise.all(
    audiences.map(async ({ value, slug, name }) => {
      const where = { ...published, audiences: { has: value } };
      const [categories, products] = await Promise.all([
        getCategories(where),
        db.product.findMany({
          where,
          orderBy: newestFirst,
          take: 24,
          select: { ...card, audiences: true },
        }),
      ]);
      // Prefer a product that is only in this section, so the pictures differ
      const product = products.find((item) => item.audiences.length === 1) ?? products[0];
      return { slug, name, categories, product: product && toCard(product) };
    }),
  );
  return sections.filter(({ product }) => product);
}

// Up to four new products for the top of the home page, from different
// categories where possible.
export async function getShowcase() {
  const found = await db.product.findMany({
    where: { ...published, variants: { some: { stock: { gt: 0 } } } },
    orderBy: newestFirst,
    take: 24,
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      categoryId: true,
      images: mainPhoto,
      variants: variantFields,
    },
  });
  const firstOfCategory = found.filter(
    (product, index) =>
      found.findIndex(({ categoryId }) => categoryId === product.categoryId) === index,
  );
  const others = found.filter((product) => !firstOfCategory.includes(product));
  return [...firstOfCategory, ...others].slice(0, 4).map(({ images, variants, ...product }) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    photo: images[0]?.url,
    variants: toShopVariants(variants),
  }));
}

export type ShowcaseProduct = Awaited<ReturnType<typeof getShowcase>>[number];

const variantFields = { select: { id: true, size: true, color: true, stock: true } };

// Shoppers see availability only up to MAX_QUANTITY, not the full stock.
function toShopVariants(variants: { id: string; size: string; color: string; stock: number }[]) {
  return variants
    .map(({ stock, ...variant }) => ({ ...variant, available: Math.min(stock, MAX_QUANTITY) }))
    .sort((a, b) => a.color.localeCompare(b.color, "uk") || compareSizes(a.size, b.size));
}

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
      audiences: true,
      category: { select: { name: true, slug: true } },
      images: { orderBy: byPosition, select: { url: true } },
      variants: variantFields,
    },
  });
  if (!product) return null;
  return { ...product, variants: toShopVariants(product.variants) };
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
