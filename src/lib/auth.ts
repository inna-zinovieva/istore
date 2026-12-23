import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "@/lib/db";
import { sendAccountExists, sendEmailConfirmation, sendPasswordReset } from "@/lib/email";
import { MIN_PASSWORD } from "@/lib/password-rules";

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    // Anyone can sign up as a shopper. Admins are made only with `npm run admin:create`.
    enabled: true,
    minPasswordLength: MIN_PASSWORD,
    requireEmailVerification: true,
    onExistingUserSignUp: ({ user }) => sendAccountExists(user.email),
    revokeSessionsOnPasswordReset: true,
    // The reset link came by email, so the address is confirmed too.
    onPasswordReset: async ({ user }) => {
      await db.user.update({ where: { id: user.id }, data: { emailVerified: true } });
    },
    sendResetPassword: async ({ user, token }) => {
      // An admin changes the password with `npm run admin:create`, so access
      // to a mailbox is not enough to get into the admin area.
      if ((user as { role?: string }).role === "admin") return;
      await sendPasswordReset(user.email, token);
    },
  },
  emailVerification: {
    // Shoppers sign in themselves after confirming. Otherwise someone could sign up
    // with another person's address and share the account once they open the link.
    autoSignInAfterVerification: false,
    sendVerificationEmail: ({ user, url }) => sendEmailConfirmation(user.email, url),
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
    customRules: {
      "/get-session": false,
      // Each of these sends an email, so nobody can flood a mailbox
      "/sign-up/email": { window: 600, max: 10 },
      "/send-verification-email": { window: 600, max: 3 },
    },
  },
});
