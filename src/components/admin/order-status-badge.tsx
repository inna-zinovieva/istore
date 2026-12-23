import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/generated/prisma/enums";
import { orderStatusLabels } from "@/lib/order-status";

const colors: Record<OrderStatus, string> = {
  NEW: "bg-[#ffd9bd] text-[#74320c]",
  PAID: "bg-ink text-white",
  SHIPPED: "bg-[#dbe6fa] text-[#1d3f86]",
  DELIVERED: "bg-[#d9efe1] text-[#1f5c39]",
  CANCELLED: "bg-tile text-muted-foreground",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge className={colors[status]}>{orderStatusLabels[status]}</Badge>;
}
