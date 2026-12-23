import type { PaymentStatus } from "@/generated/prisma/enums";

// An unpaid order holds its stock for this long
export const PAYMENT_WINDOW_MS = 60 * 60 * 1000;
// Extra time for a payment made at the last moment to finish
export const CANCEL_AFTER_MS = PAYMENT_WINDOW_MS + 5 * 60 * 1000;
export const MAX_UNPAID_PER_PHONE = 3;
// Higher, because mobile operators give many people the same address
export const MAX_UNPAID_PER_CLIENT = 10;

export function paymentDeadline(createdAt: Date) {
  return new Date(createdAt.getTime() + PAYMENT_WINDOW_MS);
}

// Seconds left to pay, or 0 if it is too late to start
export function secondsToPay(createdAt: Date, now = Date.now()) {
  const seconds = Math.floor((paymentDeadline(createdAt).getTime() - now) / 1000);
  return seconds >= 60 ? seconds : 0;
}

// monobank invoice status -> our payment status
export function paymentStatusFor(invoiceStatus: string): PaymentStatus {
  switch (invoiceStatus) {
    case "success":
      return "SUCCEEDED";
    case "reversed":
      return "REFUNDED";
    case "failure":
    case "expired":
      return "FAILED";
    default:
      return "PENDING";
  }
}
