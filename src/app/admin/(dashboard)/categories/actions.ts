"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { db } from "@/lib/db";
import { isDbError } from "@/lib/db-errors";
import { requireAdmin } from "@/lib/require-admin";
import { firstFree, slugify } from "@/lib/slug";

const categoryName = z
  .string()
  .trim()
  .min(1, "Введіть назву категорії.")
  .max(100, "Назва має бути не довша за 100 символів.");

const nameTaken = "Така категорія вже є.";
const missing = "Цієї категорії вже немає. Оновіть сторінку.";

function sameName(name: string, exceptId?: string) {
  return db.category.findFirst({
    where: { name: { equals: name, mode: "insensitive" }, id: { not: exceptId } },
    select: { id: true },
  });
}

export async function createCategory(formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = categoryName.safeParse(formData.get("name"));
  if (!name.success) return { error: name.error.issues[0].message };
  if (await sameName(name.data)) return { error: nameTaken };

  const slug = await firstFree(
    slugify(name.data) || "category",
    async (value) => (await db.category.count({ where: { slug: value } })) > 0,
  );
  try {
    await db.category.create({ data: { name: name.data, slug, isShoes: formData.has("isShoes") } });
  } catch (error) {
    if (isDbError(error, "uniqueTaken")) return { error: nameTaken };
    throw error;
  }
  revalidatePath("/admin", "layout");
  return {};
}

// The slug stays the same, so existing links to the category keep working.
export async function updateCategory(id: string, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = categoryName.safeParse(formData.get("name"));
  if (!name.success) return { error: name.error.issues[0].message };
  if (await sameName(name.data, id)) return { error: nameTaken };
  try {
    await db.category.update({
      where: { id },
      data: { name: name.data, isShoes: formData.has("isShoes") },
    });
  } catch (error) {
    if (isDbError(error, "notFound")) return { error: missing };
    throw error;
  }
  revalidatePath("/admin", "layout");
  return { message: "Збережено." };
}

export async function deleteCategory(id: string): Promise<ActionState> {
  await requireAdmin();
  const products = await db.product.count({ where: { categoryId: id } });
  const inUse = "У категорії є товари. Спочатку перенесіть або видаліть їх.";
  if (products > 0) return { error: inUse };
  try {
    await db.category.delete({ where: { id } });
  } catch (error) {
    if (isDbError(error, "stillInUse")) return { error: inUse };
    if (!isDbError(error, "notFound")) throw error;
  }
  revalidatePath("/admin", "layout");
  return {};
}
