"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Field } from "../../checkout/field";
import { AccountForm, errorText, openPage } from "../account-form";
import { ResendConfirmation } from "../resend-confirmation";

export function LoginForm({ next }: { next: string }) {
  const [unconfirmed, setUnconfirmed] = useState("");

  async function signIn(form: FormData) {
    const email = String(form.get("email")).trim();
    setUnconfirmed("");
    const { error } = await authClient.signIn.email({
      email,
      password: String(form.get("password")),
    });
    if (error?.code === "EMAIL_NOT_VERIFIED") {
      setUnconfirmed(email);
      return "Спершу підтвердьте пошту: відкрийте посилання з листа.";
    }
    if (error) {
      return errorText(
        error.status,
        error.status === 401
          ? "Неправильна пошта або пароль."
          : "Не вдалося увійти. Спробуйте ще раз.",
      );
    }
    openPage(next);
  }

  return (
    <>
      <AccountForm submitLabel="Увійти" action={signIn}>
        <Field label="Пошта" name="email" type="email" autoComplete="username" required />
        <Field
          label="Пароль"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </AccountForm>
      {unconfirmed && <ResendConfirmation key={unconfirmed} email={unconfirmed} next={next} />}
      <div className="flex flex-col gap-2 text-sm">
        <Link href="/account/forgot-password" className="self-start underline underline-offset-4">
          Забули пароль?
        </Link>
        <p>
          Ще немає акаунта?{" "}
          <Link href={`/account/register?next=${next}`} className="underline underline-offset-4">
            Зареєструватися
          </Link>
        </p>
      </div>
    </>
  );
}
