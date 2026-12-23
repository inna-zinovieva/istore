import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/admin/action-form";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { requireAdmin } from "@/lib/require-admin";
import { setProductVisible } from "./actions";
import { statusLabels } from "./status";

export const metadata: Metadata = { title: "Товари | Istore" };

export default async function ProductsPage() {
  await requireAdmin();
  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: true, variants: { select: { stock: true } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Товари</h1>
        <Link href="/admin/products/new" className={buttonVariants()}>
          Додати товар
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="text-muted-foreground">Товарів ще немає.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Назва</TableHead>
              <TableHead>Категорія</TableHead>
              <TableHead className="text-right">Ціна</TableHead>
              <TableHead className="text-right">Залишок</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead>
                <span className="sr-only">Дії</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => {
              const visible = product.status === "ACTIVE";
              return (
                <TableRow key={product.id}>
                  <TableCell className="max-w-80 whitespace-normal">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {product.name}
                    </Link>
                  </TableCell>
                  <TableCell>{product.category.name}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatPrice(product.price)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {product.variants.reduce((sum, variant) => sum + variant.stock, 0)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={visible ? "default" : "secondary"}>
                      {statusLabels[product.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <ActionForm action={setProductVisible.bind(null, product.id, !visible)}>
                      <Button type="submit" variant="outline" size="sm">
                        {visible ? "Приховати" : "Опублікувати"}
                      </Button>
                    </ActionForm>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
