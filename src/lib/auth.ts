import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "@/lib/db";
import { sendPasswordReset } from "@/lib/email";
import { MIN_PASSWORD } from "@/lib/password-rules";

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    // Anyone can sign up as a shopper. Admins are made only with `npm run admin:create`.
    enabled: true,
    minPasswordLength: MIN_PASSWORD,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => {
      // An admin changes the password with `npm run admin:create`, so access
      // to a mailbox is not enough to get into the admin area.
      if ((user as { role?: string }).role === "admin") return;
      await sendPasswordReset(user.email, token);
    },
  },
  user: {
    additionalFields: {
      // input: false means nobody can set their own role through the API.
      role: { type: "string", required: false, defaultValue: "user", input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({ data: { ...user, name: user.name.trim().slice(0, 100) } }),
      },
    },
  },
  // Not used by the shop
  disabledPaths: ["/update-user"],
  // Stored in the database so limits also hold across several servers.
  rateLimit: {
    enabled: true,
    storage: "database",
    // Every page asks this, and it reveals nothing worth guessing
    customRules: { "/get-session": false },
  },
});
