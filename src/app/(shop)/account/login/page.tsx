import type { Metadata } from "next";
import { Suspense } from "react";
import { pageAfterLogin } from "@/lib/after-login";
import { AccountPage } from "../account-page";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Вхід | Istore", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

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
  return <LoginForm next={pageAfterLogin((await searchParams).next)} />;
}
