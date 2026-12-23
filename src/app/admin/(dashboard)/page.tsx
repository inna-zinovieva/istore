import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";

export default async function AdminPage() {
  await requireAdmin();
  const [products, newOrders] = await Promise.all([
    db.product.count(),
    db.order.count({ where: { status: "NEW" } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Адмін-панель</h1>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <dt className="text-sm text-muted-foreground">
            <Link href="/admin/products" className="hover:underline hover:underline-offset-4">
              Товари
            </Link>
          </dt>
          <dd className="text-3xl font-semibold">{products}</dd>
        </div>
        <div className="rounded-lg border p-4">
          <dt className="text-sm text-muted-foreground">
            <Link href="/admin/orders?status=NEW" className="hover:underline hover:underline-offset-4">
              Нові замовлення
            </Link>
          </dt>
          <dd className="text-3xl font-semibold">{newOrders}</dd>
        </div>
      </dl>
    </div>
  );
}
