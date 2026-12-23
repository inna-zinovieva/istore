"use client";

import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { connectAccount } from "@/lib/favorites-store";

// Keeps the favorites in this browser the same as in the shopper's account.
export function FavoritesSync() {
  const { data, isPending, error } = authClient.useSession();
  const known = !isPending && !error;
  const userId = data?.user.id ?? null;

  useEffect(() => {
    // On a connection error the list stays as it is; the next page tries again.
    if (known) connectAccount(userId).catch(() => {});
  }, [known, userId]);

  return null;
}
