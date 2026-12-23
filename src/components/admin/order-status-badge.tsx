import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/generated/prisma/enums";
import { orderStatusLabels } from "@/lib/order-status";

const variants = {
  NEW: "default",
  PAID: "default",
  SHIPPED: "secondary",
  DELIVERED: "outline",
  CANCELLED: "destructive",
} as const;

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={variants[status]}>{orderStatusLabels[status]}</Badge>;
}
