"use server";

import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { OrderError } from "@/lib/orders";
import { startPayment } from "@/lib/payments";

export async function payForOrder(publicId: string): Promise<ActionState & { url?: string }> {
  if (!z.uuid().safeParse(publicId).success) return { error: "Замовлення не знайдено." };
  try {
    return { url: await startPayment(publicId) };
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    console.error("Could not start a payment", error);
    return { error: "Оплата тимчасово недоступна. Спробуйте за кілька хвилин." };
  }
}
