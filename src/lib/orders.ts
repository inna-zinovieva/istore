import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { OrderStatus } from "@/generated/prisma/enums";
import type { CartItem } from "@/lib/cart";
import { published } from "@/lib/catalog";
import { db } from "@/lib/db";
import { isDbError } from "@/lib/db-errors";
import { nextStatuses } from "@/lib/order-status";
import { MAX_UNPAID_PER_CLIENT, MAX_UNPAID_PER_PHONE } from "@/lib/payment-rules";

// A problem the shopper or admin can fix; the message is shown to them.
export class OrderError extends Error {}

type NewOrder = {
  // Empty for guests
  userId: string | null;
  publicId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  deliveryCity: string;
  deliveryAddress: string;
  comment: string | null;
  clientHash: string | null;
};

const transaction = { maxWait: 10_000, timeout: 20_000 };

// Reserves the stock and saves the order together: either both happen or neither.
// expectedTotal is what the shopper saw, so nobody is charged a price they did not see.
export async function createOrder(order: NewOrder, items: CartItem[], expectedTotal: number) {
  const { publicId } = order;
  if (await db.order.count({ where: { publicId } })) return publicId;

  try {
    await db.$transaction(async (tx) => {
      await limitUnpaidOrders(tx, order);
      const variants = await tx.productVariant.findMany({
        where: { id: { in: items.map((item) => item.id) }, product: published },
        include: { product: { select: { name: true, price: true } } },
      });
      const byId = new Map(variants.map((variant) => [variant.id, variant]));

      // Always the same sequence, so two orders cannot lock each other
      const lines = items
        .toSorted((a, b) => (a.id < b.id ? -1 : 1))
        .map(({ id, quantity }) => {
          const variant = byId.get(id);
          if (!variant) throw new OrderError("Деякі товари більше не продаються. Перевірте кошик.");
          return { variant, quantity };
        });

      const total = lines.reduce((sum, line) => sum + line.variant.product.price * line.quantity, 0);
      if (total !== expectedTotal) {
        throw new OrderError("Ціни змінилися. Перевірте нову суму й підтвердьте ще раз.");
      }

      for (const { variant, quantity } of lines) {
        // The stock check and the change are one step in the database,
        // so two shoppers cannot both get the last item.
        const { count } = await tx.productVariant.updateMany({
          where: { id: variant.id, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (count === 0) {
          throw new OrderError(
            `Недостатньо товару: ${variant.product.name}, ${variant.color}, ${variant.size}. Перевірте кошик.`,
          );
        }
      }

      await tx.order.create({
        data: {
          ...order,
          total,
          items: {
            create: lines.map(({ variant, quantity }) => ({
              variantId: variant.id,
              productName: variant.product.name,
              sku: variant.sku,
              size: variant.size,
              color: variant.color,
              unitPrice: variant.product.price,
              quantity,
            })),
          },
        },
      });
    }, transaction);
  } catch (error) {
    // The same order arrived twice at once; the other request saved it.
    const repeated =
      (isDbError(error, "uniqueTaken") || error instanceof OrderError) &&
      (await db.order.count({ where: { publicId } })) > 0;
    if (!repeated) throw error;
  }
  return publicId;
}

// Unpaid orders hold stock, so one person cannot open many of them.
async function limitUnpaidOrders(tx: Prisma.TransactionClient, order: NewOrder) {
  const limits = [
    { where: { clientHash: order.clientHash }, max: MAX_UNPAID_PER_CLIENT },
    { where: { customerPhone: order.customerPhone }, max: MAX_UNPAID_PER_PHONE },
  ];
  for (const { where, max } of limits) {
    const [value] = Object.values(where);
    if (!value) continue;
    // Orders from the same person wait for each other, so the count is exact.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`unpaid:${value}`}, 0))`;
    if ((await tx.order.count({ where: { ...where, status: "NEW" } })) >= max) {
      throw new OrderError(
        "У вас уже є кілька неоплачених замовлень. Оплатіть їх або спробуйте за годину.",
      );
    }
  }
}

export async function changeOrderStatus(id: string, from: OrderStatus, to: OrderStatus) {
  if (!nextStatuses(from)?.includes(to)) throw new OrderError("Такий статус зараз недоступний.");

  await db.$transaction(async (tx) => {
    // Matches only if nobody changed the status meanwhile, so stock is returned once.
    const { count } = await tx.order.updateMany({ where: { id, status: from }, data: { status: to } });
    if (count === 0) throw new OrderError("Статус уже змінено. Оновіть сторінку.");
    if (to !== "CANCELLED") return;

    const items = await tx.orderItem.findMany({
      where: { orderId: id, variantId: { not: null } },
      orderBy: { variantId: "asc" },
    });
    for (const item of items) {
      await tx.productVariant.updateMany({
        where: { id: item.variantId! },
        data: { stock: { increment: item.quantity } },
      });
    }
  }, transaction);
}
