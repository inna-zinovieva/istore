import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, Panel } from "@/components/admin/panel";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { createProduct } from "../actions";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Новий товар | Istore" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageTitle>Новий товар</PageTitle>
      {categories.length === 0 ? (
        <p>
          Спочатку{" "}
          <Link href="/admin/categories" className="underline underline-offset-4">
            додайте категорію
          </Link>
          .
        </p>
      ) : (
        <Panel>
          <ProductForm
            action={createProduct}
            categories={categories}
            submitLabel="Створити товар"
          />
        </Panel>
      )}
    </div>
  );
}
