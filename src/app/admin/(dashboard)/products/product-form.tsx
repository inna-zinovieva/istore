import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { Product } from "@/generated/prisma/client";
import type { FormAction } from "@/lib/action-state";
import { audiences } from "@/lib/audiences";
import { priceToInput } from "@/lib/money";
import { statusLabels } from "./status";

type Props = {
  action: FormAction;
  categories: { id: string; name: string }[];
  product?: Product;
  submitLabel: string;
};

export function ProductForm({ action, categories, product, submitLabel }: Props) {
  return (
    <ActionForm action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Назва</Label>
        <Input id="name" name="name" defaultValue={product?.name} maxLength={200} required />
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Для кого</legend>
        <div className="flex flex-wrap gap-2">
          {audiences.map(({ value, name }) => (
            <label
              key={value}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="checkbox"
                name="audiences"
                value={value}
                defaultChecked={product?.audiences.includes(value)}
                className="size-4 accent-ink"
              />
              {name}
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Позначте обидва, якщо товар підходить усім.
        </p>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="price">Ціна, грн</Label>
          <Input
            id="price"
            name="price"
            inputMode="decimal"
            placeholder="899,50"
            defaultValue={product && priceToInput(product.price)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="brand">Бренд (необов’язково)</Label>
          <Input id="brand" name="brand" defaultValue={product?.brand ?? ""} maxLength={100} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="categoryId">Категорія</Label>
          <NativeSelect
            id="categoryId"
            name="categoryId"
            defaultValue={product?.categoryId ?? ""}
            required
            className="w-full"
          >
            <NativeSelectOption value="" disabled>
              Виберіть категорію
            </NativeSelectOption>
            {categories.map((category) => (
              <NativeSelectOption key={category.id} value={category.id}>
                {category.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="status">Статус</Label>
          <NativeSelect
            // Shows the new value when the status is changed elsewhere
            key={product?.status}
            id="status"
            name="status"
            defaultValue={product?.status ?? "DRAFT"}
            className="w-full"
          >
            {Object.entries(statusLabels).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Опис</Label>
        <Textarea
          id="description"
          name="description"
          rows={6}
          defaultValue={product?.description}
          maxLength={5000}
        />
      </div>
      <Button type="submit" className="self-start">
        {submitLabel}
      </Button>
    </ActionForm>
  );
}
