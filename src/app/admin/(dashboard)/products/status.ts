import type { ProductStatus } from "@/generated/prisma/enums";

export const statusLabels: Record<ProductStatus, string> = {
  DRAFT: "Чернетка",
  ACTIVE: "Опубліковано",
  HIDDEN: "Приховано",
};
