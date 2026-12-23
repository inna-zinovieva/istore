import type { Metadata } from "next";
import { TrackLanes } from "@/components/shop/track-lanes";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Вхід | Istore",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-track px-4 py-16 [--primary:var(--ink)]">
      <TrackLanes className="absolute inset-0 h-full w-full opacity-35" />
      <div className="relative flex w-full max-w-sm flex-col gap-6 rounded-xl bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-2">
          <p className="font-heading text-4xl leading-none font-extrabold uppercase">Istore</p>
          <h1 className="text-muted-foreground">Вхід для адміністратора</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
