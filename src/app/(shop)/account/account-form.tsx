"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  submitLabel: string;
  // Returns an error to show, or nothing when all went well
  action: (form: FormData) => Promise<string | undefined | void>;
  children: React.ReactNode;
};

export function AccountForm({ submitLabel, action, children }: Props) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const problem = await action(form).catch(() => "Немає з’єднання. Спробуйте ще раз.");
    if (problem) {
      setError(problem);
      setPending(false);
    }
  }

  return (
    // method="post" keeps the password out of the URL if JavaScript has not loaded.
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-4">
      {children}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending}
        className="h-12 rounded-2xl bg-ink text-base text-white hover:bg-ink/85"
      >
        {pending ? "Зачекайте…" : submitLabel}
      </Button>
    </form>
  );
}

export function errorText(status: number, fallback: string) {
  if (status === 429) return "Забагато спроб. Зачекайте трохи й спробуйте ще раз.";
  return fallback;
}

// Full page load, so nothing cached from before sign-in is reused.
export function openPage(page: string) {
  window.location.assign(page);
}
