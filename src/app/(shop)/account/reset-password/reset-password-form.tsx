"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { MAX_PASSWORD, MIN_PASSWORD } from "@/lib/password-rules";
import { Field } from "../../checkout/field";
import { AccountForm, errorText } from "../account-form";

export function ResetPasswordForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);

  async function reset(form: FormData) {
    const { error } = await authClient.resetPassword({
      newPassword: String(form.get("password")),
      token,
    });
    if (error) {
      return errorText(error.status, "Посилання недійсне або застаріле. Надішліть собі нове.");
    }
    setDone(true);
  }

  if (done) {
    return (
      <p role="status">
        Пароль змінено.{" "}
        <Link href="/account/login" className="underline underline-offset-4">
          Увійти
        </Link>
      </p>
    );
  }
  return (
    <>
      <AccountForm submitLabel="Зберегти пароль" action={reset}>
        <Field
          label={`Новий пароль, від ${MIN_PASSWORD} символів`}
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD}
          maxLength={MAX_PASSWORD}
          required
        />
      </AccountForm>
      <Link
        href="/account/forgot-password"
        className="self-start text-sm underline underline-offset-4"
      >
        Надіслати нове посилання
      </Link>
    </>
  );
}
