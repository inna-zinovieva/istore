import type { NextRequest } from "next/server";
import { z } from "zod";
import { addFavorites, getFavoriteIds, removeFavorites } from "@/lib/account-favorites";
import { getCurrentUser } from "@/lib/current-user";
import { isProductId, MAX_FAVORITES } from "@/lib/favorites";

const input = z.object({ ids: z.array(z.string().refine(isProductId)).max(MAX_FAVORITES) });

// Every request answers with the full list saved in the account.
async function handle(request: NextRequest, change?: typeof addFavorites) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });
  if (change) {
    const body = input.safeParse(await request.json().catch(() => null));
    if (!body.success) return Response.json({ error: "Invalid ids" }, { status: 400 });
    await change(user.id, body.data.ids);
  }
  return Response.json(await getFavoriteIds(user.id), { headers: { "Cache-Control": "no-store" } });
}

export const GET = (request: NextRequest) => handle(request);
export const POST = (request: NextRequest) => handle(request, addFavorites);
export const DELETE = (request: NextRequest) => handle(request, removeFavorites);
