import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/auth";

// Call this in every admin page, server action and route handler.
// The check in proxy.ts is only a shortcut and does not protect data.
export const requireAdmin = cache(async () => {
  await connection();
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user.role !== "admin") redirect("/admin/login");
  return { id: session.user.id, name: session.user.name, email: session.user.email };
});
