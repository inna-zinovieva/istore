"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { db } from "@/lib/db";
import { isDbError } from "@/lib/db-errors";
import { requireAdmin } from "@/lib/require-admin";
import { parseSizes, shoeSizes } from "@/lib/sizes";
import { firstFree, slugify } from "@/lib/slug";

const stockError = "Залишок має бути цілим числом від 0 до 100000.";
const stock = z
  .string()
  .trim()
  .regex(/^\d{1,6}$/, stockError)
  .transform(Number)
  .refine((value) => value <= 100_000, stockError);

const newVariants = z.object({
  color: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Введіть колір.")
    .max(50, "Назва кольору має бути не довша за 50 символів."),
  sizes: z
    .string()
    .transform(parseSizes)
    .refine((sizes) => sizes.length > 0, "Вкажіть хоча б один розмір.")
    .refine((sizes) => sizes.length <= 30, "Можна додати не більше 30 розмірів за раз.")
    .refine(
      (sizes) => sizes.every((size) => size.length <= 20),
      "Розмір має бути не довший за 20 символів. Розділяйте розміри комою.",
    ),
  stock,
});

const duplicate = (sizes: string[]) => `У цьому кольорі вже є розміри: ${sizes.join(", ")}.`;

export async function addVariants(productId: string, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const fields = newVariants.safeParse({
    ...Object.fromEntries(formData),
    // One text field for clothes, several checkboxes for shoes
    sizes: formData.getAll("sizes").join(","),
  });
  if (!fields.success) return { error: fields.error.issues[0].message };
  const { color, sizes, stock } = fields.data;

  const product = await db.product.findUnique({
    where: { id: productId },
    select: {
      slug: true,
      category: { select: { isShoes: true } },
      variants: { where: { color, size: { in: sizes } }, select: { size: true } },
    },
  });
  if (!product) return { error: "Цього товару вже немає. Оновіть сторінку." };
  if (product.category.isShoes && !sizes.every((size) => shoeSizes.includes(size))) {
    return { error: `Розмір взуття має бути від ${shoeSizes[0]} до ${shoeSizes.at(-1)}.` };
  }
  if (product.variants.length > 0) {
    return { error: duplicate(product.variants.map((variant) => variant.size)) };
  }

  const data = await Promise.all(
    sizes.map(async (size) => ({
      productId,
      color,
      size,
      stock,
      sku: await firstFree(
        [product.slug, slugify(color), slugify(size)].filter(Boolean).join("-").toUpperCase(),
        async (value) => (await db.productVariant.count({ where: { sku: value } })) > 0,
      ),
    })),
  );
  try {
    await db.productVariant.createMany({ data });
  } catch (error) {
    if (isDbError(error, "uniqueTaken")) {
      return { error: "Не вдалося додати: такий розмір або артикул уже є. Перевірте список." };
    }
    throw error;
  }
  revalidatePath("/admin", "layout");
  return {};
}

// shown is the number the admin saw. If an order changed the stock meanwhile,
// nothing is saved, so the sale is not overwritten.
export async function setStock(
  id: string,
  shown: number,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const value = stock.safeParse(formData.get("stock"));
  if (!value.success) return { error: stockError };
  const { count } = await db.productVariant.updateMany({
    where: { id, stock: shown },
    data: { stock: value.data },
  });
  revalidatePath("/admin", "layout");
  if (count === 0)
    return { error: "Залишок щойно змінився. Перевірте нове число й збережіть ще раз." };
  return { message: "Збережено." };
}

// Past orders keep their own copy of the size and color.
export async function deleteVariant(id: string): Promise<ActionState> {
  await requireAdmin();
  await db.productVariant.deleteMany({ where: { id } });
  revalidatePath("/admin", "layout");
  return {};
}
