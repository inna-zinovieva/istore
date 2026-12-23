import type { Metadata } from "next";
import { Suspense } from "react";
import { pageAfterLogin } from "@/lib/after-login";
import { AccountPage } from "../account-page";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Вхід | Istore", robots: { index: false } };

type Props = {
  searchParams: Promise<{ next?: string | string[]; confirmed?: string; error?: string }>;
};

export default function LoginPage({ searchParams }: Props) {
  return (
    <AccountPage title="Вхід">
      <Suspense>
        <Form searchParams={searchParams} />
      </Suspense>
    </AccountPage>
  );
}

async function Form({ searchParams }: Props) {
  const { next, confirmed, error } = await searchParams;
  return (
    <>
      {confirmed && (
        <p role="status" className="rounded-2xl bg-tile p-4 text-sm">
          {error
            ? "Посилання недійсне або застаріле. Увійдіть, і ми запропонуємо надіслати нове."
            : "Пошту підтверджено. Тепер увійдіть."}
        </p>
      )}
      <LoginForm next={pageAfterLogin(next)} />
    </>
  );
}
