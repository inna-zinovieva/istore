"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { Audience } from "@/generated/prisma/enums";
import type { ActionState } from "@/lib/action-state";
import { deletePhotos } from "@/lib/cloudinary";
import { db } from "@/lib/db";
import { isDbError } from "@/lib/db-errors";
import { parsePrice } from "@/lib/money";
import { requireAdmin } from "@/lib/require-admin";
import { firstFree, slugify } from "@/lib/slug";

const productFields = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Введіть назву товару.")
    .max(200, "Назва має бути не довша за 200 символів."),
  brand: z
    .string()
    .trim()
    .max(100, "Бренд має бути не довший за 100 символів.")
    .transform((brand) => brand || null),
  description: z.string().trim().max(5000, "Опис має бути не довший за 5000 символів."),
  price: z.string().transform((text, context) => {
    const price = parsePrice(text);
    if (price) return price;
    context.addIssue({
      code: "custom",
      message: "Введіть ціну більшу за 0, наприклад 899 або 899,50.",
    });
    return z.NEVER;
  }),
  audiences: z
    .array(z.enum(Audience))
    .min(1, "Виберіть, для кого товар: чоловіки, жінки або обидва."),
  categoryId: z.string().min(1, "Виберіть категорію."),
  status: z.enum(["DRAFT", "ACTIVE", "HIDDEN"]),
});

function readFields(formData: FormData) {
  return productFields.safeParse({
    ...Object.fromEntries(formData),
    audiences: formData.getAll("audiences"),
  });
}

const missing = "Цього товару вже немає. Оновіть сторінку.";
const categoryMissing = "Цієї категорії вже немає. Виберіть іншу.";

export async function createProduct(formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const fields = readFields(formData);
  if (!fields.success) return { error: fields.error.issues[0].message };

  const slug = await firstFree(
    slugify(fields.data.name) || "product",
    async (value) => (await db.product.count({ where: { slug: value } })) > 0,
  );
  let id: string;
  try {
    ({ id } = await db.product.create({ data: { ...fields.data, slug }, select: { id: true } }));
  } catch (error) {
    if (isDbError(error, "stillInUse")) return { error: categoryMissing };
    if (isDbError(error, "uniqueTaken")) return { error: "Спробуйте зберегти ще раз." };
    throw error;
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/products/${id}`);
}

// The slug stays the same, so existing links to the product keep working.
export async function updateProduct(id: string, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const fields = readFields(formData);
  if (!fields.success) return { error: fields.error.issues[0].message };
  try {
    await db.product.update({ where: { id }, data: fields.data });
  } catch (error) {
    if (isDbError(error, "notFound")) return { error: missing };
    if (isDbError(error, "stillInUse")) return { error: categoryMissing };
    throw error;
  }
  revalidatePath("/admin", "layout");
  return { message: "Збережено." };
}

export async function setProductVisible(id: string, visible: boolean): Promise<ActionState> {
  await requireAdmin();
  try {
    await db.product.update({ where: { id }, data: { status: visible ? "ACTIVE" : "HIDDEN" } });
  } catch (error) {
    if (isDbError(error, "notFound")) return { error: missing };
    throw error;
  }
  revalidatePath("/admin", "layout");
  return {};
}

// Past orders keep their own copy of the product details.
export async function deleteProduct(id: string): Promise<ActionState> {
  await requireAdmin();
  const photos = await db.productImage.findMany({
    where: { productId: id },
    select: { publicId: true },
  });
  await db.product.deleteMany({ where: { id } });
  after(async () => {
    try {
      await deletePhotos(photos.map(({ publicId }) => publicId));
    } catch (error) {
      console.error("Could not delete the photos of a deleted product", error);
    }
  });
  revalidatePath("/admin", "layout");
  redirect("/admin/products");
}
