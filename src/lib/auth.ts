import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "@/lib/db";

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // Accounts are created only with `npm run admin:create`.
    disableSignUp: true,
    minPasswordLength: 12,
  },
  user: {
    additionalFields: {
      // input: false means nobody can set their own role through the API.
      role: { type: "string", required: false, defaultValue: "user", input: false },
    },
  },
  // Stored in the database so limits also hold across several servers.
  rateLimit: { enabled: true, storage: "database" },
});
