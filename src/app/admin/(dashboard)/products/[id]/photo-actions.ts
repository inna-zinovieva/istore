"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { deletePhotos, getPhotoUrl, signUpload } from "@/lib/cloudinary";
import { db } from "@/lib/db";
import { isDbError } from "@/lib/db-errors";
import { MAX_PHOTOS } from "@/lib/photo-rules";
import { requireAdmin } from "@/lib/require-admin";

const missing = "Цього товару вже немає. Оновіть сторінку.";
const tooMany = `Не більше ${MAX_PHOTOS} фото на товар.`;
const unavailable = "Cloudinary не відповідає або ключ неправильний. Перевірте CLOUDINARY_URL.";

const folder = (productId: string) => `istore/${productId}/`;

type Upload = ReturnType<typeof signUpload>;

export async function preparePhoto(
  productId: string,
): Promise<{ error: string; upload?: undefined } | { error?: undefined; upload: Upload }> {
  await requireAdmin();
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { _count: { select: { images: true } } },
  });
  if (!product) return { error: missing };
  if (product._count.images >= MAX_PHOTOS) return { error: tooMany };
  try {
    return { upload: signUpload(folder(productId) + randomUUID()) };
  } catch (error) {
    console.error("Could not prepare an upload", error);
    return { error: unavailable };
  }
}

// Called after the browser has uploaded the photo. The address comes from
// Cloudinary itself, not from the browser.
export async function savePhoto(productId: string, publicId: string): Promise<ActionState> {
  await requireAdmin();
  const name = publicId.startsWith(folder(productId)) && publicId.slice(folder(productId).length);
  if (!z.uuid().safeParse(name).success) return { error: "Не вдалося зберегти фото." };
  try {
    const url = await getPhotoUrl(publicId);
    if (!url) return { error: "Фото не завантажилося. Спробуйте ще раз." };
    const last = await db.productImage.aggregate({ where: { productId }, _max: { position: true } });
    await db.productImage.create({
      data: { productId, publicId, url, position: (last._max.position ?? -1) + 1 },
    });
  } catch (error) {
    if (isDbError(error, "stillInUse")) return { error: missing };
    // The same photo was already saved
    if (!isDbError(error, "uniqueTaken")) {
      console.error("Could not save a photo", error);
      return { error: unavailable };
    }
  }
  revalidatePath("/admin", "layout");
  return {};
}

export async function makeMainPhoto(productId: string, id: string): Promise<ActionState> {
  await requireAdmin();
  const first = await db.productImage.aggregate({ where: { productId }, _min: { position: true } });
  await db.productImage.updateMany({
    where: { id, productId },
    data: { position: (first._min.position ?? 0) - 1 },
  });
  revalidatePath("/admin", "layout");
  return {};
}

export async function deletePhoto(id: string): Promise<ActionState> {
  await requireAdmin();
  const photo = await db.productImage.findUnique({ where: { id } });
  if (photo) {
    try {
      await deletePhotos([photo.publicId]);
    } catch (error) {
      console.error("Could not delete a photo", error);
      return { error: unavailable };
    }
    await db.productImage.deleteMany({ where: { id } });
  }
  revalidatePath("/admin", "layout");
  return {};
}
