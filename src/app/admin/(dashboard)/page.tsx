import Link from "next/link";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { PageTitle, Panel } from "@/components/admin/panel";
import { formatDateTime } from "@/lib/date";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { requireAdmin } from "@/lib/require-admin";

// Sizes with this many units or fewer are shown as running out
const LOW_STOCK = 2;

export default async function AdminPage() {
  await requireAdmin();
  const lowStock = { stock: { lte: LOW_STOCK }, product: { status: "ACTIVE" as const } };
  const [newOrders, paidOrders, products, lowCount, orders, low] = await Promise.all([
    db.order.count({ where: { status: "NEW" } }),
    db.order.count({ where: { status: "PAID" } }),
    db.product.count({ where: { status: "ACTIVE" } }),
    db.productVariant.count({ where: lowStock }),
    db.order.findMany({
      orderBy: { number: "desc" },
      take: 5,
      select: {
        id: true,
        number: true,
        status: true,
        customerName: true,
        total: true,
        createdAt: true,
      },
    }),
    db.productVariant.findMany({
      where: lowStock,
      orderBy: [{ stock: "asc" }, { id: "asc" }],
      take: 5,
      select: {
        id: true,
        size: true,
        color: true,
        stock: true,
        product: { select: { id: true, name: true } },
      },
    }),
  ]);

  const stats = [
    { label: "Нові замовлення", value: newOrders, href: "/admin/orders?status=NEW" },
    {
      label: "Оплачені, чекають відправлення",
      value: paidOrders,
      href: "/admin/orders?status=PAID",
    },
    { label: "Товари в продажу", value: products, href: "/admin/products" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageTitle>Огляд</PageTitle>
      <ul className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, href }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full flex-col justify-between gap-3 rounded-xl border bg-card p-4 hover:border-ink sm:p-5"
            >
              <span className="text-sm text-muted-foreground">{label}</span>
              <span className="font-heading text-5xl leading-none font-extrabold tabular-nums">
                {value}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel title="Останні замовлення">
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">Замовлень ще немає.</p>
          ) : (
            <ul className="divide-y">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium break-words underline-offset-4 hover:underline"
                    >
                      №{order.number}, {order.customerName}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-medium tabular-nums">{formatPrice(order.total)}</span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={`Закінчуються або закінчилися: ${lowCount}`}>
          {low.length === 0 ? (
            <p className="text-sm text-muted-foreground">Усіх розмірів вистачає.</p>
          ) : (
            <ul className="divide-y">
              {low.map(({ id, size, color, stock, product }) => (
                <li
                  key={id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="font-medium break-words underline-offset-4 hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {color}, {size}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-medium tabular-nums">
                    {stock === 0 ? "Немає" : `${stock} шт.`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
