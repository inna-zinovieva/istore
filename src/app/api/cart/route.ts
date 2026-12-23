import type { NextRequest } from "next/server";
import { isVariantId, MAX_ITEMS } from "@/lib/cart";
import { getCartVariants } from "@/lib/catalog";
import { cancelUnpaidOrdersLater } from "@/lib/payments";

export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "").split(",");
  if (ids.length > MAX_ITEMS || !ids.every(isVariantId)) {
    return Response.json({ error: "Invalid ids" }, { status: 400 });
  }
  await cancelUnpaidOrdersLater();
  return Response.json(await getCartVariants(ids), { headers: { "Cache-Control": "no-store" } });
}
