import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { getCurrentUser } from "@/lib/current-user";
import { formatDateTime } from "@/lib/date";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = { title: "Акаунт | Istore", robots: { index: false } };

export default function AccountHomePage() {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <h1 className="font-heading text-5xl leading-none font-extrabold uppercase">Акаунт</h1>
      <Suspense fallback={<p className="text-muted-foreground">Завантаження…</p>}>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) redirect("/account/login");
  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { number: "desc" },
    take: 50,
    select: {
      publicId: true,
      number: true,
      status: true,
      total: true,
      createdAt: true,
      items: { select: { id: true, productName: true } },
    },
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-tile p-5">
        <div className="min-w-0">
          <p className="font-medium break-words">{user.name}</p>
          <p className="text-sm break-all text-muted-foreground">{user.email}</p>
        </div>
        <SignOutButton />
      </div>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Мої замовлення</h2>
        {orders.length === 0 ? (
          <p>
            Замовлень ще немає.{" "}
            <Link href="/catalog" className="underline underline-offset-4">
              Перейти до каталогу
            </Link>
          </p>
        ) : (
          <ul className="divide-y border-y">
            {orders.map((order) => (
              <li key={order.publicId} className="flex items-start justify-between gap-4 py-4">
                <div className="min-w-0">
                  <Link
                    href={`/orders/${order.publicId}`}
                    className="font-medium underline underline-offset-4"
                  >
                    Замовлення №{order.number}
                  </Link>
                  <p className="text-sm text-muted-foreground">{formatDateTime(order.createdAt)}</p>
                  <p className="text-sm break-words">
                    {order.items.map(({ productName }) => productName).join(", ")}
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
      </section>
    </>
  );
}
