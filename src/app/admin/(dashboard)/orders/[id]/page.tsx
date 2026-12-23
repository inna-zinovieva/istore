import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { PageTitle, Panel } from "@/components/admin/panel";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { OrderStatus, PaymentStatus } from "@/generated/prisma/enums";
import { formatDateTime } from "@/lib/date";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { nextStatuses } from "@/lib/order-status";
import { refreshPayments } from "@/lib/payments";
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

const paymentLabels: Record<PaymentStatus, string> = {
  PENDING: "Очікує оплати",
  SUCCEEDED: "Оплачено",
  FAILED: "Не оплачено",
  REFUNDED: "Гроші повернуто",
};

function cancelQuestion(status: OrderStatus) {
  const refund =
    status === "NEW" ? "" : " Гроші покупцеві потрібно повернути окремо, у кабінеті monobank.";
  return `Скасувати замовлення? Товар повернеться в залишок, а відновити замовлення не можна.${refund}`;
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  await refreshPayments(id);
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true, payments: { orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();

  const refundDue =
    order.status === "CANCELLED" && order.payments.some(({ status }) => status === "SUCCEEDED");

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
    <div className="flex max-w-4xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/admin/orders" className="text-sm text-muted-foreground hover:text-foreground">
          ← Усі замовлення
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <PageTitle>Замовлення №{order.number}</PageTitle>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground">{formatDateTime(order.createdAt)}</p>
      </div>

      {refundDue && (
        <p role="alert" className="rounded-xl border border-destructive bg-card p-4">
          Замовлення скасовано, але покупець за нього заплатив. Поверніть гроші в кабінеті monobank.
        </p>
      )}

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

      <Panel title="Покупець і доставка">
        <dl className="grid gap-4 sm:grid-cols-2">
          {details.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="break-words whitespace-pre-line">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="Товари">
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
                <TableCell className="text-right tabular-nums">
                  {formatPrice(item.unitPrice)}
                </TableCell>
                <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPrice(item.unitPrice * item.quantity)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-right text-lg font-semibold tabular-nums">
          Разом: {formatPrice(order.total)}
        </p>
      </Panel>

      <Panel title="Оплата">
        {order.payments.length === 0 ? (
          <p className="text-muted-foreground">Покупець ще не починав оплату.</p>
        ) : (
          <ul className="divide-y">
            {order.payments.map((payment) => (
              <li key={payment.id} className="flex flex-wrap justify-between gap-x-4 py-2">
                <span>
                  {paymentLabels[payment.status]}, {formatPrice(payment.amount)}
                </span>
                <span className="text-sm break-all text-muted-foreground">
                  {formatDateTime(payment.createdAt)}, рахунок {payment.externalId}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
