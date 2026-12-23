import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Empty fallback lets `prisma generate` run before a database is configured.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
