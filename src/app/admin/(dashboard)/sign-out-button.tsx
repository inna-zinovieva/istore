"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setFailed(false);
    const { error } = await authClient.signOut().catch(() => ({ error: true }));
    if (error) {
      setFailed(true);
      return;
    }
    // Full page load, so no admin data stays in the browser's page cache.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin/login");
  }

  return (
    <Button
      variant="ghost"
      className="bg-white/10 text-white hover:bg-white/20 hover:text-white"
      onClick={signOut}
    >
      {failed ? "Не вдалося, ще раз" : "Вийти"}
    </Button>
  );
}
