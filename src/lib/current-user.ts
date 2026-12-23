import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { auth } from "@/lib/auth";

// The signed-in person, or null. For admin pages use requireAdmin().
export const getCurrentUser = cache(async () => {
  await connection();
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
});
