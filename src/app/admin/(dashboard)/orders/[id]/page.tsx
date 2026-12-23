import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { OrderStatus } from "@/generated/prisma/enums";
import { formatDateTime } from "@/lib/date";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { nextStatuses } from "@/lib/order-status";
import { requireAdmin } from "@/lib/require-admin";
import { setOrderStatus } from "../actions";

export const metadata: Metadata = { title: "Замовлення | Istore" };

const buttonLabels: Record<OrderStatus, string> = {
  NEW: "",
  PAID: "Позначити оплаченим",
  SHIPPED: "Позначити відправленим",
  DELIVERED: "Позначити доставленим",
  CANCELLED: "Скасувати замовлення",
};

function cancelQuestion(status: OrderStatus) {
  const refund = status === "NEW" ? "" : " Гроші покупцеві потрібно повернути окремо.";
  return `Скасувати замовлення? Товар повернеться в залишок, а відновити замовлення не можна.${refund}`;
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();

  const details = [
    { label: "Покупець", value: order.customerName },
    {
      label: "Телефон",
      value: (
        <a href={`tel:${order.customerPhone}`} className="underline underline-offset-4">
          {order.customerPhone}
        </a>
      ),
    },
    { label: "Пошта", value: order.customerEmail },
    { label: "Місто", value: order.deliveryCity },
    { label: "Відділення або адреса", value: order.deliveryAddress },
    { label: "Коментар", value: order.comment },
  ].filter(({ value }) => value);

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/admin/orders" className="text-sm text-muted-foreground hover:text-foreground">
          ← Усі замовлення
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Замовлення №{order.number}</h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground">{formatDateTime(order.createdAt)}</p>
      </div>

      {nextStatuses(order.status).length > 0 && (
        <div className="flex flex-wrap items-start gap-2">
          {nextStatuses(order.status).map((status) => {
            const cancel = status === "CANCELLED";
            return (
              <ActionForm
                key={status}
                action={setOrderStatus.bind(null, order.id, order.status, status)}
                confirm={cancel ? cancelQuestion(order.status) : undefined}
              >
                <Button type="submit" variant={cancel ? "destructive" : "default"}>
                  {buttonLabels[status]}
                </Button>
              </ActionForm>
            );
          })}
        </div>
      )}

      <dl className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
        {details.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="break-words whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Товар</TableHead>
              <TableHead>Артикул</TableHead>
              <TableHead className="text-right">Ціна</TableHead>
              <TableHead className="text-right">Кількість</TableHead>
              <TableHead className="text-right">Сума</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="min-w-40 whitespace-normal">
                  {item.productName}
                  <span className="block text-sm text-muted-foreground">
                    {item.color}, {item.size}
                  </span>
                </TableCell>
                <TableCell className="max-w-48 text-xs break-all whitespace-normal text-muted-foreground">
                  {item.sku}
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatPrice(item.unitPrice)}</TableCell>
                <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPrice(item.unitPrice * item.quantity)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-right text-lg font-semibold tabular-nums">Разом: {formatPrice(order.total)}</p>
      </div>
    </div>
  );
}
