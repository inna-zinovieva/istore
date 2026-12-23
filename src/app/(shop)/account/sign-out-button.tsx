"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { connectAccount } from "@/lib/favorites-store";
import { openPage } from "./account-form";

export function SignOutButton() {
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setFailed(false);
    const { error } = await authClient.signOut().catch(() => ({ error: true }));
    if (error) {
      setFailed(true);
      return;
    }
    await connectAccount(null);
    openPage("/");
  }

  return (
    <Button variant="outline" onClick={signOut}>
      {failed ? "Не вдалося, ще раз" : "Вийти"}
    </Button>
  );
}
