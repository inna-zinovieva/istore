import type { NextRequest } from "next/server";
import { z } from "zod";
import { cleanQuery } from "@/lib/delivery-search";
import { findBranches } from "@/lib/nova-poshta";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const city = z.guid().safeParse(params.get("city"));
  if (!city.success) return Response.json({ error: "Invalid city" }, { status: 400 });
  try {
    return Response.json(await findBranches(city.data, cleanQuery(params.get("q"))));
  } catch (error) {
    console.error("Branch search failed", error);
    return Response.json({ error: "Nova Poshta is unavailable" }, { status: 502 });
  }
}
