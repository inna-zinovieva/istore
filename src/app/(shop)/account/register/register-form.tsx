"use client";

import Link from "next/link";
import { useState } from "react";
import { confirmedPage } from "@/lib/after-login";
import { authClient } from "@/lib/auth-client";
import { MAX_PASSWORD, MIN_PASSWORD } from "@/lib/password-rules";
import { Field } from "../../checkout/field";
import { AccountForm, errorText } from "../account-form";
import { ResendConfirmation } from "../resend-confirmation";

export function RegisterForm({ next }: { next: string }) {
  const [sentTo, setSentTo] = useState("");

  async function signUp(form: FormData) {
    const email = String(form.get("email")).trim();
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")),
      email,
      password: String(form.get("password")),
      callbackURL: confirmedPage(next),
    });
    if (error) {
      return errorText(
        error.status,
        "Не вдалося зареєструватися. Перевірте дані й спробуйте ще раз.",
      );
    }
    setSentTo(email);
  }

  // The same answer when the account already exists; the email explains that.
  if (sentTo) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status">
          Ми надіслали лист на <strong className="break-all">{sentTo}</strong>. Відкрийте посилання
          в ньому, щоб підтвердити пошту. Воно діє одну годину.
        </p>
        <ResendConfirmation email={sentTo} next={next} />
      </div>
    );
  }

  return (
    <>
      <AccountForm submitLabel="Зареєструватися" action={signUp}>
        <Field label="Ім’я та прізвище" name="name" autoComplete="name" maxLength={100} required />
        <Field
          label="Пошта"
          name="email"
          type="email"
          autoComplete="username"
          maxLength={200}
          required
        />
        <Field
          label={`Пароль, від ${MIN_PASSWORD} символів`}
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD}
          maxLength={MAX_PASSWORD}
          required
        />
      </AccountForm>
      <p className="text-sm">
        Уже є акаунт?{" "}
        <Link href={`/account/login?next=${next}`} className="underline underline-offset-4">
          Увійти
        </Link>
      </p>
    </>
  );
}
