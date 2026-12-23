import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  }
  // Connecting to Neon takes about a second, so keep idle connections longer
  // than the default 10 seconds, but less than the 5 minutes before Neon sleeps.
  const adapter = new PrismaPg({ connectionString, idleTimeoutMillis: 4 * 60 * 1000 });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as {
  prisma?: { client: ReturnType<typeof createClient>; madeBy: typeof PrismaClient };
};

// Reuse one client across hot reloads in development. After a schema change the
// generated PrismaClient is a new class, so the old client is replaced.
const saved = globalForPrisma.prisma;
export const db = saved?.madeBy === PrismaClient ? saved.client : createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = { client: db, madeBy: PrismaClient };
}
