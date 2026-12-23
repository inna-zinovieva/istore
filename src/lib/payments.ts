import "server-only";
import { after, connection } from "next/server";
import type { OrderStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { createInvoice, getInvoice, removeInvoice } from "@/lib/monobank";
import { changeOrderStatus, OrderError } from "@/lib/orders";
import { CANCEL_AFTER_MS, paymentStatusFor, secondsToPay } from "@/lib/payment-rules";

const provider = "monobank";

type SavedPayment = { id: string; externalId: string | null; amount: number; orderId: string };

// Asks monobank for the current state and saves it. Every payment result goes
// through here, so an order is never marked as paid because of what a browser
// or an outdated notification says.
async function syncPayment(payment: SavedPayment) {
  if (!payment.externalId) return "expired";
  const invoice = await getInvoice(payment.externalId);
  const status = paymentStatusFor(invoice.status);

  if (status === "SUCCEEDED") {
    if (invoice.amount !== payment.amount) {
      throw new Error(`Payment ${payment.id}: paid ${invoice.amount}, expected ${payment.amount}`);
    }
    await db.$transaction([
      db.payment.updateMany({
        where: { id: payment.id, status: { in: ["PENDING", "FAILED"] } },
        data: { status },
      }),
      // A cancelled order stays cancelled; the admin sees that a refund is due.
      db.order.updateMany({
        where: { id: payment.orderId, status: "NEW" },
        data: { status: "PAID" },
      }),
    ]);
  } else if (status === "FAILED") {
    await db.payment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { status } });
  } else if (status === "REFUNDED") {
    await db.payment.updateMany({
      where: { id: payment.id, status: { not: status } },
      data: { status },
    });
  }
  return invoice.status;
}

// Starting a payment and cancelling an order must not overlap: otherwise
// a shopper could pay for an order that was just cancelled.
function withOrderLock<T>(orderId: string, work: () => Promise<T>) {
  return db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`order:${orderId}`}, 0))`;
      return work();
    },
    { maxWait: 10_000, timeout: 60_000 },
  );
}

const openPayments = (orderId: string) =>
  db.payment.findMany({
    where: { orderId, provider, status: { in: ["PENDING", "FAILED"] } },
    orderBy: { createdAt: "desc" },
  });

const isInProgress = (status: string) => status === "processing" || status === "hold";

// Makes sure nobody can pay through the old invoices any more.
async function closeInvoices(orderId: string) {
  let result: "closed" | "paid" | "inProgress" = "closed";
  for (const payment of await openPayments(orderId)) {
    let status = await syncPayment(payment);
    if (status === "created" || status === "failure") {
      await removeInvoice(payment.externalId!);
      // The shopper may have paid a moment before
      status = await syncPayment(payment);
    }
    if (status === "success") return "paid";
    if (status !== "expired" && status !== "reversed") result = "inProgress";
  }
  return result;
}

// Returns the address of the monobank page where the shopper pays.
export async function startPayment(publicId: string) {
  const found = await db.order.findUnique({ where: { publicId }, select: { id: true } });
  if (!found) throw new OrderError("Замовлення не знайдено.");

  return withOrderLock(found.id, async () => {
    const latest = (await openPayments(found.id))[0];
    if (latest?.pageUrl) {
      const status = await syncPayment(latest);
      if (status === "created") return latest.pageUrl;
      if (isInProgress(status)) throw new OrderError("Попередня оплата ще обробляється.");
    }
    if ((await closeInvoices(found.id)) === "inProgress") {
      throw new OrderError("Попередня оплата ще обробляється.");
    }

    const order = await db.order.findUniqueOrThrow({ where: { id: found.id } });
    if (order.status !== "NEW") throw new OrderError("Це замовлення вже не потрібно оплачувати.");
    const validity = secondsToPay(order.createdAt);
    if (!validity) throw new OrderError("Час на оплату минув. Оформіть замовлення ще раз.");

    const site = process.env.BETTER_AUTH_URL;
    if (!site) throw new Error("BETTER_AUTH_URL is not set");
    const invoice = await createInvoice({
      amount: order.total,
      reference: order.id,
      destination: `Замовлення №${order.number}, Istore`,
      validity,
      redirectUrl: `${site}/orders/${publicId}`,
      // monobank cannot reach a laptop, so notifications work only on the real site
      webHookUrl: site.startsWith("https://") ? `${site}/api/payments/monobank` : undefined,
    });
    await db.payment.create({
      data: {
        provider,
        externalId: invoice.invoiceId,
        pageUrl: invoice.pageUrl,
        amount: order.total,
        orderId: order.id,
      },
    });
    return invoice.pageUrl;
  });
}

// Called when monobank says that an invoice changed.
export async function handleInvoiceChange(invoiceId: string) {
  const payment = await db.payment.findUnique({
    where: { provider_externalId: { provider, externalId: invoiceId } },
  });
  if (payment) await syncPayment(payment);
}

// Refreshes an order before showing it. If monobank does not answer,
// the page shows what is already saved.
export async function refreshPayments(orderId: string) {
  let inProgress = false;
  try {
    const payments = await db.payment.findMany({
      where: {
        orderId,
        provider,
        OR: [
          { status: "PENDING" },
          { status: "FAILED", order: { status: "NEW" } },
          // Notices a refund made in the monobank account
          { status: "SUCCEEDED", order: { status: "CANCELLED" } },
        ],
      },
    });
    for (const payment of payments) {
      if (isInProgress(await syncPayment(payment))) inProgress = true;
    }
  } catch (error) {
    console.error("Could not refresh payments", error);
  }
  return { inProgress };
}

// The admin's status change. An unpaid order is first closed for payment.
export async function changeStatusSafely(id: string, from: OrderStatus, to: OrderStatus) {
  if (from !== "NEW") return changeOrderStatus(id, from, to);
  await withOrderLock(id, async () => {
    const invoices = await closeInvoices(id);
    if (invoices === "paid") throw new OrderError("Покупець щойно оплатив замовлення.");
    if (invoices === "inProgress") {
      throw new OrderError("Покупець саме оплачує замовлення. Спробуйте за хвилину.");
    }
    await changeOrderStatus(id, from, to);
  });
}

// Returns the stock of orders that nobody paid for in time.
export async function cancelUnpaidOrders() {
  const orders = await db.order.findMany({
    where: { status: "NEW", createdAt: { lt: new Date(Date.now() - CANCEL_AFTER_MS) } },
    orderBy: { createdAt: "asc" },
    take: 20,
    select: { id: true },
  });
  for (const { id } of orders) {
    try {
      await changeStatusSafely(id, "NEW", "CANCELLED");
    } catch (error) {
      // Paid at the last moment, or changed by someone else: nothing to cancel
      if (!(error instanceof OrderError)) console.error("Could not cancel an unpaid order", error);
    }
  }
}

let lastCleanup = 0;

// Visits to the shop and the admin area start the cleanup, at most once
// a minute, after the page is sent. So it needs no separate scheduler.
export async function cancelUnpaidOrdersLater() {
  // Only for real visits, not while Next.js prepares a page in advance
  await connection();
  after(async () => {
    if (Date.now() - lastCleanup < 60_000) return;
    lastCleanup = Date.now();
    await cancelUnpaidOrders();
  });
}
