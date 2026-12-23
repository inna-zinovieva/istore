import type { OrderStatus } from "@/generated/prisma/enums";

export const orderStatusLabels: Record<OrderStatus, string> = {
  NEW: "Нове",
  PAID: "Оплачене",
  SHIPPED: "Відправлене",
  DELIVERED: "Доставлене",
  CANCELLED: "Скасоване",
};

const next: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function nextStatuses(status: OrderStatus) {
  return next[status];
}
