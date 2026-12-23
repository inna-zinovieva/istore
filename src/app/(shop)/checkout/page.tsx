import type { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/db";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = {
  title: "Оформлення замовлення | Istore",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-5xl leading-none font-extrabold uppercase">
        Оформлення замовлення
      </h1>
      <Suspense fallback={<p className="text-muted-foreground">Завантаження…</p>}>
        <Form />
      </Suspense>
    </div>
  );
}

// Fills in what is already known about a signed-in shopper.
async function Form() {
  const user = await getCurrentUser();
  if (!user) return <CheckoutForm />;
  const last = await db.order.findFirst({
    where: { userId: user.id },
    orderBy: { number: "desc" },
    select: { customerPhone: true },
  });
  return (
    <CheckoutForm customer={{ name: user.name, email: user.email, phone: last?.customerPhone }} />
  );
}
