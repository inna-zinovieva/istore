import Form from "next/form";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type { getFilterOptions } from "@/lib/catalog";
import { catalogHref, sortLabels, type CatalogFilters } from "@/lib/catalog-filters";
import { priceToInput } from "@/lib/money";
import { FilterPanel } from "./filter-panel";

type Props = {
  filters: CatalogFilters;
  options: Awaited<ReturnType<typeof getFilterOptions>>;
};

export function Filters({ filters, options }: Props) {
  return (
    <FilterPanel>
      {/* The key resets the fields when the filters change through a link. */}
      <Form key={catalogHref(filters)} action="/catalog" className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="sort">Сортування</Label>
          <NativeSelect id="sort" name="sort" defaultValue={filters.sort} className="w-full">
            {Object.entries(sortLabels).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="category">Категорія</Label>
          <NativeSelect id="category" name="category" defaultValue={filters.category} className="w-full">
            <NativeSelectOption value="">Усі</NativeSelectOption>
            {options.categories.map(({ name, slug }) => (
              <NativeSelectOption key={slug} value={slug}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <CheckboxGroup legend="Розмір" name="size" values={options.sizes} checked={filters.sizes} />
        <CheckboxGroup legend="Колір" name="color" values={options.colors} checked={filters.colors} />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Ціна, грн</legend>
          <div className="flex gap-2">
            <Input
              name="min"
              inputMode="decimal"
              aria-label="Ціна від"
              placeholder="від"
              defaultValue={filters.minPrice == null ? "" : priceToInput(filters.minPrice)}
            />
            <Input
              name="max"
              inputMode="decimal"
              aria-label="Ціна до"
              placeholder="до"
              defaultValue={filters.maxPrice == null ? "" : priceToInput(filters.maxPrice)}
            />
          </div>
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit">Застосувати</Button>
          <Link href="/catalog" className={buttonVariants({ variant: "ghost" })}>
            Скинути
          </Link>
        </div>
      </Form>
    </FilterPanel>
  );
}

function CheckboxGroup(props: { legend: string; name: string; values: string[]; checked: string[] }) {
  if (props.values.length === 0) return null;
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{props.legend}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {props.values.map((value) => (
          <label key={value} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name={props.name}
              value={value}
              defaultChecked={props.checked.includes(value)}
              className="size-4 accent-primary"
            />
            {value}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
