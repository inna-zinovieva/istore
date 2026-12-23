import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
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
    db.product.findUnique({ where: { id }, include: {
        variants: true,
        images: { orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true, url: true } },
      }, }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/admin/products" className="text-sm text-muted-foreground hover:text-foreground">
          ← Усі товари
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight break-words">{product.name}</h1>
      </div>

      <ProductForm
        key={product.id}
        action={updateProduct.bind(null, product.id)}
        categories={categories}
        product={product}
        submitLabel="Зберегти"
      />

      <Photos productId={product.id} photos={product.images} />

      <Variants productId={product.id} variants={product.variants} />

      <section className="flex flex-col gap-3 border-t pt-6">
        <h2 className="font-semibold">Видалення</h2>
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
      </section>
    </div>
  );
}
