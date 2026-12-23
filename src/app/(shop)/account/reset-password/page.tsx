import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountPage } from "../account-page";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  title: "Новий пароль | Istore",
  robots: { index: false },
  // The address holds a secret code, so it is not passed to other sites
  referrer: "no-referrer",
};

type Props = { searchParams: Promise<{ token?: string | string[] }> };

export default function ResetPasswordPage({ searchParams }: Props) {
  return (
    <AccountPage title="Новий пароль">
      <Suspense>
        <Form searchParams={searchParams} />
      </Suspense>
    </AccountPage>
  );
}

async function Form({ searchParams }: Props) {
  return <ResetPasswordForm token={String((await searchParams).token ?? "")} />;
}
