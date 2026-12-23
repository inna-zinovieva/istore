import { Prisma } from "@/generated/prisma/client";

const codes = { uniqueTaken: "P2002", stillInUse: "P2003", notFound: "P2025" };

export function isDbError(error: unknown, kind: keyof typeof codes) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === codes[kind];
}
