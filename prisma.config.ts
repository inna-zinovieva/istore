import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Same files Next.js reads; the first one that defines a value wins.
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrations need Neon's direct connection, not the pooled one the app uses.
  // Empty fallback lets `prisma generate` run before a database is configured.
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "",
  },
});
