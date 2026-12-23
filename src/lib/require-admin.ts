import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";

// Call this in every admin page, server action and route handler.
// The check in proxy.ts is only a shortcut and does not protect data.
export const requireAdmin = cache(async () => {
  const user = await getCurrentUser();
  if (user?.role !== "admin") redirect("/admin/login");
  return { id: user.id, name: user.name, email: user.email };
});
