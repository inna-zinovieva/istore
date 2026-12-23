import Form from "next/form";
import Link from "next/link";
import { ColorDot } from "@/components/shop/color-dot";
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
        {filters.audience && <input type="hidden" name="for" value={filters.audience} />}
        {filters.category && <input type="hidden" name="category" value={filters.category} />}
        <CheckboxGroup legend="Розмір" name="size" values={options.sizes} checked={filters.sizes} />
        <CheckboxGroup dots legend="Колір" name="color" values={options.colors} checked={filters.colors} />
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
          <Button type="submit">Показати</Button>
          <Link href={catalogHref({ audience: filters.audience, category: filters.category })} className={buttonVariants({ variant: "ghost" })}>
            Скинути
          </Link>
        </div>
      </Form>
    </FilterPanel>
  );
}

type CheckboxGroupProps = {
  legend: string;
  name: string;
  values: string[];
  checked: string[];
  dots?: boolean;
};

function CheckboxGroup({ legend, name, values, checked, dots }: CheckboxGroupProps) {
  if (values.length === 0) return null;
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <label
            key={value}
            className="flex h-9 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 text-sm hover:bg-tile has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="checkbox"
              name={name}
              value={value}
              defaultChecked={checked.includes(value)}
              className="sr-only"
            />
            {dots && <ColorDot name={value} />}
            {value}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
