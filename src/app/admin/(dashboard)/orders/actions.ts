"use server";

import { revalidatePath } from "next/cache";
import type { OrderStatus } from "@/generated/prisma/enums";
import type { ActionState } from "@/lib/action-state";
import { OrderError } from "@/lib/orders";
import { changeStatusSafely } from "@/lib/payments";
import { requireAdmin } from "@/lib/require-admin";

export async function setOrderStatus(
  id: string,
  from: OrderStatus,
  to: OrderStatus,
): Promise<ActionState> {
  await requireAdmin();
  let error: string | undefined;
  try {
    await changeStatusSafely(id, from, to);
  } catch (caught) {
    if (!(caught instanceof OrderError)) throw caught;
    error = caught.message;
  }
  revalidatePath("/admin", "layout");
  return { error };
}
