import { ActionForm } from "@/components/action-form";
import { Panel } from "@/components/admin/panel";
import { ColorDot } from "@/components/shop/color-dot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ProductVariant } from "@/generated/prisma/client";
import { compareSizes, shoeSizes } from "@/lib/sizes";
import { addVariants, deleteVariant, setStock } from "./variant-actions";

export function Variants({
  productId,
  isShoes,
  variants,
}: {
  productId: string;
  isShoes: boolean;
  variants: ProductVariant[];
}) {
  const sorted = variants.toSorted(
    (a, b) => a.color.localeCompare(b.color, "uk") || compareSizes(a.size, b.size),
  );

  return (
    <Panel title="Розміри, кольори та залишки">
      <ActionForm
        action={addVariants.bind(null, productId)}
        resetOnSuccess
        className="flex flex-wrap items-end gap-2"
      >
        <div className="flex min-w-32 flex-1 flex-col gap-2">
          <Label htmlFor="color">Колір</Label>
          <Input id="color" name="color" placeholder="чорний" maxLength={50} required />
        </div>
        {isShoes ? (
          <ShoeSizes />
        ) : (
          <div className="flex min-w-40 flex-1 flex-col gap-2">
            <Label htmlFor="sizes">Розміри через кому</Label>
            <Input id="sizes" name="sizes" placeholder="S, M, L" required />
          </div>
        )}
        <div className="flex w-36 flex-col gap-2">
          <Label htmlFor="new-stock">Штук кожного</Label>
          <Input
            id="new-stock"
            name="stock"
            type="number"
            min={0}
            max={100000}
            defaultValue={0}
            required
          />
        </div>
        <Button type="submit">Додати</Button>
      </ActionForm>

      {sorted.length === 0 ? (
        <p className="text-muted-foreground">Розмірів ще немає, тож купити товар не можна.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Колір</TableHead>
              <TableHead>Розмір</TableHead>
              <TableHead>Артикул</TableHead>
              <TableHead>Залишок</TableHead>
              <TableHead>
                <span className="sr-only">Дії</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((variant) => {
              const name = `${variant.color}, ${variant.size}`;
              return (
                <TableRow key={variant.id}>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <ColorDot name={variant.color} />
                      {variant.color}
                    </span>
                  </TableCell>
                  <TableCell>
                    {variant.size}
                    {isShoes && !shoeSizes.includes(variant.size) && (
                      <span className="block text-xs text-destructive">не розмір взуття</span>
                    )}
                  </TableCell>
                  <TableCell className="max-w-48 text-xs break-all whitespace-normal text-muted-foreground">
                    {variant.sku}
                  </TableCell>
                  <TableCell>
                    <ActionForm
                      action={setStock.bind(null, variant.id, variant.stock)}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <Input
                        // Shows the new number when an order changes the stock
                        key={variant.stock}
                        name="stock"
                        type="number"
                        min={0}
                        max={100000}
                        defaultValue={variant.stock}
                        aria-label={`Залишок: ${name}`}
                        required
                        className="w-24"
                      />
                      <Button
                        type="submit"
                        variant="outline"
                        aria-label={`Зберегти залишок: ${name}`}
                      >
                        Зберегти
                      </Button>
                    </ActionForm>
                  </TableCell>
                  <TableCell className="text-right">
                    <ActionForm
                      action={deleteVariant.bind(null, variant.id)}
                      confirm={`Видалити варіант «${name}»?`}
                    >
                      <Button type="submit" variant="destructive" aria-label={`Видалити: ${name}`}>
                        Видалити
                      </Button>
                    </ActionForm>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Panel>
  );
}

function ShoeSizes() {
  return (
    <fieldset className="order-first w-full">
      <legend className="mb-2 text-sm font-medium">Розміри</legend>
      <div className="flex flex-wrap gap-2">
        {shoeSizes.map((size) => (
          <label
            key={size}
            className="flex h-10 min-w-11 cursor-pointer items-center justify-center rounded-lg border text-sm tabular-nums hover:bg-tile has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input type="checkbox" name="sizes" value={size} className="sr-only" />
            {size}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
