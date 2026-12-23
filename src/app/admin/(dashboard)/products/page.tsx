import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, Panel } from "@/components/admin/panel";
import { ActionForm } from "@/components/action-form";
import { ProductPhoto } from "@/components/shop/product-photo";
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
import { audienceNames } from "@/lib/audiences";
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
    include: {
      category: true,
      variants: { orderBy: { color: "asc" }, select: { stock: true, color: true } },
      images: { orderBy: [{ position: "asc" }, { id: "asc" }], take: 1, select: { url: true } },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <PageTitle>Товари</PageTitle>
        <Link href="/admin/products/new" className={buttonVariants()}>
          Додати товар
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="text-muted-foreground">Товарів ще немає.</p>
      ) : (
        <Panel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Назва</TableHead>
                <TableHead className="max-xl:hidden">Для кого</TableHead>
                <TableHead className="max-xl:hidden">Категорія</TableHead>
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
                const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
                return (
                  <TableRow key={product.id}>
                    <TableCell className="max-w-80 min-w-52 whitespace-normal">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="flex items-center gap-3 font-medium underline-offset-4 hover:underline"
                      >
                        <ProductPhoto
                          url={product.images[0]?.url}
                          name={product.name}
                          color={product.variants[0]?.color}
                          sizes="48px"
                          className="w-12 shrink-0"
                        />
                        <span className="min-w-0 break-words">
                          {product.name}
                          <span className="block text-xs font-normal text-muted-foreground xl:hidden">
                            {product.category.name} · {audienceNames(product.audiences)}
                          </span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="max-xl:hidden">
                      {audienceNames(product.audiences)}
                    </TableCell>
                    <TableCell className="max-xl:hidden">{product.category.name}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatPrice(product.price)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {stock > 0 ? (
                        stock
                      ) : (
                        <span className="font-medium text-destructive">Немає</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          visible ? "bg-[#d9efe1] text-[#1f5c39]" : "bg-tile text-muted-foreground"
                        }
                      >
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
        </Panel>
      )}
    </div>
  );
}
