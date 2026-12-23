import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Вхід | Istore",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-tile px-4 py-16">
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-3xl bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-2">
          <p className="font-heading text-4xl leading-none font-semibold">istore</p>
          <h1 className="text-muted-foreground">Вхід для адміністратора</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
