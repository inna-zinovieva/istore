import type { Metadata } from "next";
import { Suspense } from "react";
import { pageAfterLogin } from "@/lib/after-login";
import { AccountPage } from "../account-page";
import { EmailNote } from "../email-note";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Реєстрація | Istore", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default function RegisterPage({ searchParams }: Props) {
  return (
    <AccountPage title="Реєстрація">
      <EmailNote />
      <Suspense>
        <Form searchParams={searchParams} />
      </Suspense>
    </AccountPage>
  );
}

async function Form({ searchParams }: Props) {
  return <RegisterForm next={pageAfterLogin((await searchParams).next)} />;
}
