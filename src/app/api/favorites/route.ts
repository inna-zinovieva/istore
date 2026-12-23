import type { NextRequest } from "next/server";
import { getProductCards } from "@/lib/catalog";
import { isProductId, MAX_FAVORITES } from "@/lib/favorites";

export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "").split(",");
  if (ids.length > MAX_FAVORITES || !ids.every(isProductId)) {
    return Response.json({ error: "Invalid ids" }, { status: 400 });
  }
  return Response.json(await getProductCards(ids), { headers: { "Cache-Control": "no-store" } });
}
