import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { PageTitle, Panel } from "@/components/admin/panel";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { OrderStatus } from "@/generated/prisma/enums";
import { formatDateTime } from "@/lib/date";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { orderStatusLabels } from "@/lib/order-status";
import { cancelUnpaidOrdersLater } from "@/lib/payments";
import { requireAdmin } from "@/lib/require-admin";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Замовлення | Istore" };

const PAGE_SIZE = 50;

function ordersHref(status?: OrderStatus, page = 1) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/admin/orders?${params}` : "/admin/orders";
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function OrdersPage({ searchParams }: Props) {
  await requireAdmin();
  await cancelUnpaidOrdersLater();
  const params = await searchParams;
  const status = Object.values(OrderStatus).find((value) => value === params.status);
  const page = /^[1-9]\d{0,4}$/.test(String(params.page)) ? Number(params.page) : 1;

  const [counts, orders] = await Promise.all([
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.findMany({
      where: { status },
      orderBy: { number: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        number: true,
        status: true,
        customerName: true,
        deliveryCity: true,
        total: true,
        createdAt: true,
        payments: { where: { status: "SUCCEEDED" }, select: { id: true } },
      },
    }),
  ]);
  const count = (value?: OrderStatus) =>
    counts.reduce((sum, row) => (!value || row.status === value ? sum + row._count : sum), 0);
  const pages = Math.max(1, Math.ceil(count(status) / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-6">
      <PageTitle>Замовлення</PageTitle>

      <nav aria-label="Статус замовлень" className="flex flex-wrap gap-2">
        {[undefined, ...Object.values(OrderStatus)].map((value) => (
          <Link
            key={value ?? "ALL"}
            href={ordersHref(value)}
            aria-current={value === status ? "page" : undefined}
            className={cn(
              buttonVariants({ variant: value === status ? "default" : "outline", size: "sm" }),
            )}
          >
            {value ? orderStatusLabels[value] : "Усі"} ({count(value)})
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="text-muted-foreground">Замовлень немає.</p>
      ) : (
        <Panel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Номер</TableHead>
                <TableHead>Дата</TableHead>
                <TableHead>Покупець</TableHead>
                <TableHead>Місто</TableHead>
                <TableHead className="text-right">Сума</TableHead>
                <TableHead>Статус</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium underline underline-offset-4"
                    >
                      №{order.number}
                    </Link>
                  </TableCell>
                  <TableCell>{formatDateTime(order.createdAt)}</TableCell>
                  <TableCell className="max-w-60 break-words whitespace-normal">
                    {order.customerName}
                  </TableCell>
                  <TableCell className="max-w-40 break-words whitespace-normal">
                    {order.deliveryCity}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatPrice(order.total)}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                    {order.status === "CANCELLED" && order.payments.length > 0 && (
                      <span className="block text-xs text-destructive">Поверніть гроші</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      )}

      {pages > 1 && (
        <nav aria-label="Сторінки" className="flex items-center gap-4 text-sm">
          {page > 1 && (
            <Link href={ordersHref(status, Math.min(page - 1, pages))} className="underline">
              Назад
            </Link>
          )}
          <span>
            {page} з {pages}
          </span>
          {page < pages && (
            <Link href={ordersHref(status, page + 1)} className="underline">
              Далі
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
