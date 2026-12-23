import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { formatDateTime } from "@/lib/date";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { orderStatusLabels } from "@/lib/order-status";
import { paymentDeadline, secondsToPay } from "@/lib/payment-rules";
import { refreshPayments } from "@/lib/payments";
import { PayButton, PaymentWatcher } from "./pay-button";

export const metadata: Metadata = {
  title: "Ваше замовлення | Istore",
  robots: { index: false },
  referrer: "no-referrer",
};

type Props = { params: Promise<{ publicId: string }> };

export default function OrderPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Завантаження…</p>}>
      <OrderDetails params={params} />
    </Suspense>
  );
}

// Anyone with the link can open this page, so it never shows the name,
// phone or address.
async function OrderDetails({ params }: Props) {
  const publicId = z.uuid().safeParse((await params).publicId);
  if (!publicId.success) notFound();
  await connection();
  const where = { publicId: publicId.data };
  const found = await db.order.findUnique({ where, select: { id: true } });
  if (!found) notFound();
  const { inProgress } = await refreshPayments(found.id);
  const order = await db.order.findUniqueOrThrow({
    where,
    select: {
      createdAt: true,
      payments: { orderBy: { createdAt: "desc" }, select: { status: true } },
      number: true,
      status: true,
      total: true,
      items: {
        select: { id: true, productName: true, color: true, size: true, unitPrice: true, quantity: true },
      },
    },
  });
  const paid = order.payments.some(({ status }) => status === "SUCCEEDED");
  const lastFailed = order.payments[0]?.status === "FAILED";
  const canPay = secondsToPay(order.createdAt) > 0;

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-5xl leading-none font-extrabold">Замовлення №{order.number}</h1>
        <p>Статус: {orderStatusLabels[order.status].toLowerCase()}</p>
        {order.status === "NEW" && !inProgress && (
          <p className="text-muted-foreground">
            {canPay
              ? `Товар зарезервовано для вас. Оплатіть до ${formatDateTime(paymentDeadline(order.createdAt))}, інакше замовлення буде скасовано.`
              : "Час на оплату минув, замовлення буде скасовано."}
          </p>
        )}
        {order.status === "NEW" && !inProgress && lastFailed && canPay && (
          <p role="alert" className="text-destructive">
            Попередня оплата не пройшла. Спробуйте ще раз.
          </p>
        )}
        {order.status === "PAID" && (
          <p className="text-muted-foreground">
            Дякуємо! Оплату отримано, готуємо замовлення до відправлення. Збережіть посилання на цю
            сторінку, щоб перевіряти статус.
          </p>
        )}
        {order.status === "CANCELLED" && paid && (
          <p>Ви оплатили це замовлення, але його скасовано. Ми повернемо вам гроші.</p>
        )}
      </div>
      <ul className="divide-y border-y">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4 py-3">
            <span className="min-w-0 break-words">
              {item.productName}
              <span className="block text-sm text-muted-foreground">
                {item.color}, {item.size} × {item.quantity}
              </span>
            </span>
            <span className="whitespace-nowrap tabular-nums">
              {formatPrice(item.unitPrice * item.quantity)}
            </span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between gap-4 font-semibold">
        <span>Разом</span>
        <span className="tabular-nums">{formatPrice(order.total)}</span>
      </p>
      {order.status === "NEW" &&
        (inProgress ? (
          <PaymentWatcher />
        ) : (
          canPay && (
            <PayButton
              publicId={publicId.data}
              label={`Оплатити ${formatPrice(order.total)}`}
            />
          )
        ))}
    </div>
  );
}
