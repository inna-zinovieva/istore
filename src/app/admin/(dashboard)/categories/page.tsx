import type { Metadata } from "next";
import { PageTitle, Panel } from "@/components/admin/panel";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { shoeSizes } from "@/lib/sizes";
import { createCategory, deleteCategory, updateCategory } from "./actions";

export const metadata: Metadata = { title: "Категорії | Istore" };

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageTitle>Категорії</PageTitle>
      <p className="text-muted-foreground">
        Позначте «Взуття», щоб товари категорії мали розміри від {shoeSizes[0]} до{" "}
        {shoeSizes.at(-1)}.
      </p>

      <Panel>
        <ActionForm
          action={createCategory}
          resetOnSuccess
          className="flex flex-wrap items-end gap-2"
        >
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="new-category">Нова категорія</Label>
            <Input
              id="new-category"
              name="name"
              placeholder="Наприклад, Футболки"
              maxLength={100}
              required
            />
          </div>
          <ShoesCheckbox />
          <Button type="submit">Додати</Button>
        </ActionForm>
      </Panel>

      {categories.length === 0 ? (
        <p className="text-muted-foreground">Категорій ще немає.</p>
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {categories.map((category) => (
            <li key={category.id} className="flex flex-wrap items-start gap-2 p-3 sm:px-5">
              <ActionForm
                action={updateCategory.bind(null, category.id)}
                className="flex min-w-60 flex-1 flex-wrap items-center gap-2"
              >
                <Input
                  name="name"
                  defaultValue={category.name}
                  aria-label={`Назва категорії ${category.name}`}
                  maxLength={100}
                  required
                  className="flex-1"
                />
                <ShoesCheckbox checked={category.isShoes} />
                <span className="w-20 text-sm text-muted-foreground">
                  Товарів: {category._count.products}
                </span>
                <Button type="submit" variant="outline">
                  Зберегти
                </Button>
              </ActionForm>
              <ActionForm
                action={deleteCategory.bind(null, category.id)}
                confirm={`Видалити категорію «${category.name}»?`}
              >
                <Button type="submit" variant="destructive">
                  Видалити
                </Button>
              </ActionForm>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ShoesCheckbox({ checked }: { checked?: boolean }) {
  return (
    <label className="flex h-8 cursor-pointer items-center gap-2 px-1 text-sm">
      <input
        type="checkbox"
        name="isShoes"
        defaultChecked={checked}
        className="size-4 accent-ink"
      />
      Взуття
    </label>
  );
}
