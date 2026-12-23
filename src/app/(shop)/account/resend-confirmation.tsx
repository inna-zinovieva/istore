"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { confirmedPage } from "@/lib/after-login";
import { authClient } from "@/lib/auth-client";
import { errorText } from "./account-form";

export function ResendConfirmation({ email, next }: { email: string; next: string }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function resend() {
    setPending(true);
    const { error } = await authClient
      .sendVerificationEmail({ email, callbackURL: confirmedPage(next) })
      .catch(() => ({ error: { status: 0 } }));
    setMessage(
      error
        ? errorText(error.status, "Не вдалося надіслати лист. Спробуйте ще раз.")
        : "Надіслали ще раз. Перевірте також папку «Спам».",
    );
    setPending(false);
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button type="button" variant="outline" disabled={pending} onClick={resend}>
        Надіслати лист ще раз
      </Button>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </div>
  );
}
