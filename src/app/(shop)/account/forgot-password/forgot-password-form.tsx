"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Field } from "../../checkout/field";
import { AccountForm, errorText } from "../account-form";

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);

  async function request(form: FormData) {
    const { error } = await authClient.requestPasswordReset({ email: String(form.get("email")) });
    if (error) return errorText(error.status, "Не вдалося надіслати лист. Спробуйте ще раз.");
    setSent(true);
  }

  // The same answer for every address, so nobody can check who has an account.
  if (sent) {
    return (
      <p role="status">
        Якщо акаунт із цією поштою є, ми надіслали на неї посилання. Воно діє одну годину.
      </p>
    );
  }
  return (
    <AccountForm submitLabel="Надіслати посилання" action={request}>
      <Field label="Пошта" name="email" type="email" autoComplete="username" required />
    </AccountForm>
  );
}
