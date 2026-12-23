import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { PageTitle, Panel } from "@/components/admin/panel";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { deleteProduct, updateProduct } from "../actions";
import { ProductForm } from "../product-form";
import { Photos } from "./photos";
import { Variants } from "./variants";

export const metadata: Metadata = { title: "Товар | Istore" };

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: {
        category: { select: { isShoes: true } },
        variants: true,
        images: { orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true, url: true } },
      },
    }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href="/admin/products"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Усі товари
        </Link>
        <PageTitle>{product.name}</PageTitle>
        {product.status === "ACTIVE" && (
          <Link
            href={`/products/${product.slug}`}
            className="self-start text-sm underline underline-offset-4"
          >
            Відкрити в магазині
          </Link>
        )}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="Про товар">
            <ProductForm
              key={product.id}
              action={updateProduct.bind(null, product.id)}
              categories={categories}
              product={product}
              submitLabel="Зберегти"
            />
          </Panel>

          <Variants
            productId={product.id}
            isShoes={product.category.isShoes}
            variants={product.variants}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <Photos productId={product.id} photos={product.images} />

          <Panel title="Видалення">
            <p className="text-sm text-muted-foreground">
              Щоб тимчасово прибрати товар із магазину, виберіть статус «Приховано».
            </p>
            <ActionForm
              action={deleteProduct.bind(null, product.id)}
              confirm={`Видалити «${product.name}» назавжди разом із фото, розмірами й залишками?`}
            >
              <Button type="submit" variant="destructive">
                Видалити товар
              </Button>
            </ActionForm>
          </Panel>
        </div>
      </div>
    </div>
  );
}
