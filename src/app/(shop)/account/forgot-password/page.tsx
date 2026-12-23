import type { Metadata } from "next";
import { AccountPage } from "../account-page";
import { EmailNote } from "../email-note";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Відновлення пароля | Istore",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <AccountPage title="Новий пароль">
      <EmailNote />
      <ForgotPasswordForm />
    </AccountPage>
  );
}
