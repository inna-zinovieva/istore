"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { payForOrder } from "./actions";

export function PayButton({ publicId, label }: { publicId: string; label: string }) {
  const router = useRouter();

  async function pay() {
    const result = await payForOrder(publicId);
    if (result.url) window.location.assign(result.url);
    // The order may have been paid or cancelled meanwhile
    else router.refresh();
    return result;
  }

  return (
    <ActionForm action={pay} className="flex flex-col items-start gap-2">
      <Button type="submit" size="lg" className="h-12 rounded-2xl bg-ink text-base text-white hover:bg-ink/85">
        {label}
      </Button>
    </ActionForm>
  );
}

// Checks again every few seconds while monobank finishes the payment.
export function PaymentWatcher() {
  const router = useRouter();
  useEffect(() => {
    let checks = 0;
    const timer = setInterval(() => {
      if (++checks > 40) clearInterval(timer);
      else router.refresh();
    }, 3000);
    return () => clearInterval(timer);
  }, [router]);
  return <p role="status">Оплата обробляється. Сторінка оновиться сама.</p>;
}
