import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/require-admin";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = {
  title: "Адмін-панель | Istore",
  robots: { index: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6 text-muted-foreground">Завантаження…</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    // Main buttons in the admin area use the shop's red
    <div className="flex flex-1 flex-col bg-tile [--primary:var(--track)] lg:flex-row">
      <header className="flex flex-col gap-3 bg-ink px-4 py-3 text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:gap-8 lg:py-6">
        <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-start lg:gap-2 lg:px-3">
          <span className="font-heading text-4xl leading-none font-extrabold uppercase">
            Istore
          </span>
          <Link
            href="/"
            className="text-sm text-white/75 underline-offset-4 hover:text-white hover:underline"
          >
            До магазину
          </Link>
        </div>
        <AdminNav />
        <div className="flex min-w-0 items-center justify-between gap-2 lg:mt-auto lg:flex-col lg:items-start lg:px-3">
          <span className="max-w-full truncate text-sm text-white/75">{admin.email}</span>
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 py-6 sm:px-6 lg:py-8">
        {children}
      </main>
    </div>
  );
}
