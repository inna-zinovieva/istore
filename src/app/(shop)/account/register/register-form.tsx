"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { MAX_PASSWORD, MIN_PASSWORD } from "@/lib/password-rules";
import { Field } from "../../checkout/field";
import { AccountForm, errorText, openPage } from "../account-form";

export function RegisterForm({ next }: { next: string }) {
  async function signUp(form: FormData) {
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")),
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) {
      return errorText(
        error.status,
        error.code?.startsWith("USER_ALREADY_EXISTS")
          ? "Акаунт із цією поштою вже є. Увійдіть або відновіть пароль."
          : "Не вдалося зареєструватися. Перевірте дані й спробуйте ще раз.",
      );
    }
    openPage(next);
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
