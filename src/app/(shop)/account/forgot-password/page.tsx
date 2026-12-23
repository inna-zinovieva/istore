import type { Metadata } from "next";
import { hasEmail } from "@/lib/email";
import { AccountPage } from "../account-page";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Відновлення пароля | Istore",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <AccountPage title="Новий пароль">
      {process.env.NODE_ENV === "development" && !hasEmail() && (
        <p className="rounded-lg bg-tile p-4 text-sm">
          Режим розробки: пошту ще не налаштовано, тому посилання з’явиться в терміналі.
        </p>
      )}
      <ForgotPasswordForm />
    </AccountPage>
  );
}
