"use server";

import { createHmac } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { isVariantId, MAX_ITEMS, MAX_QUANTITY } from "@/lib/cart";
import { getCurrentUser } from "@/lib/current-user";
import { createOrder, OrderError } from "@/lib/orders";
import { cancelUnpaidOrdersLater } from "@/lib/payments";
import { parsePhone } from "@/lib/phone";

const text = (missing: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, missing)
    .max(max, `Занадто довгий текст: не більше ${max} символів у полі.`);

const customer = z.object({
  customerName: text("Введіть ім’я та прізвище.", 100),
  customerPhone: z.string().transform((value, context) => {
    const phone = parsePhone(value);
    if (phone) return phone;
    context.addIssue({ code: "custom", message: "Введіть телефон у форматі 050 123 45 67." });
    return z.NEVER;
  }),
  customerEmail: z
    .string()
    .trim()
    .max(200, "Занадто довга адреса пошти.")
    .transform((email) => email || null)
    .pipe(z.email("Перевірте адресу пошти.").nullable()),
  deliveryMethod: z.enum(["branch", "courier"]),
  // Saved as plain text, so a typed address is accepted when the search does not work.
  deliveryCity: z.string({ error: "Виберіть місто." }).pipe(text("Виберіть місто зі списку.", 200)),
  deliveryAddress: z
    .string({ error: "Виберіть відділення або введіть адресу." })
    .pipe(text("Виберіть відділення або введіть адресу.", 300)),
  comment: z
    .string()
    .trim()
    .max(1000, "Коментар має бути не довший за 1000 символів.")
    .transform((comment) => comment || null),
});

const cart = z.object({
  publicId: z.uuid(),
  expectedTotal: z.number().int().positive(),
  items: z
    .array(
      z.object({
        id: z.string().refine(isVariantId),
        quantity: z.number().int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1)
    .max(MAX_ITEMS)
    .refine((items) => new Set(items.map((item) => item.id)).size === items.length),
});

export type CheckoutCart = z.infer<typeof cart>;

// The address itself is never saved, only a scrambled form of it.
async function getClientHash() {
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0].trim();
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!address || !secret) return null;
  return createHmac("sha256", secret).update(`order-limit:${address}`).digest("hex");
}

export async function placeOrder(
  cartInput: CheckoutCart,
  formData: FormData,
): Promise<ActionState & { orderId?: string }> {
  const details = customer.safeParse(Object.fromEntries(formData));
  if (!details.success) return { error: details.error.issues[0].message };
  const order = cart.safeParse(cartInput);
  if (!order.success) return { error: "Не вдалося прочитати кошик. Оновіть сторінку." };

  await cancelUnpaidOrdersLater();
  const { publicId, items, expectedTotal } = order.data;
  const { deliveryMethod, ...contact } = details.data;
  if (deliveryMethod === "courier") contact.deliveryAddress = `Кур’єр: ${contact.deliveryAddress}`;
  try {
    const orderId = await createOrder(
      {
        publicId,
        userId: (await getCurrentUser())?.id ?? null,
        clientHash: await getClientHash(),
        ...contact,
      },
      items,
      expectedTotal,
    );
    revalidatePath("/admin", "layout");
    return { orderId };
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    throw error;
  }
}
