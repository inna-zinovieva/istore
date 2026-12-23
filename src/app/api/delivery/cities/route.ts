import type { NextRequest } from "next/server";
import { cleanQuery, MIN_CITY_QUERY } from "@/lib/delivery-search";
import { findCities } from "@/lib/nova-poshta";

export async function GET(request: NextRequest) {
  const query = cleanQuery(request.nextUrl.searchParams.get("q"));
  if (query.length < MIN_CITY_QUERY) return Response.json([]);
  try {
    return Response.json(await findCities(query));
  } catch (error) {
    console.error("City search failed", error);
    return Response.json({ error: "Nova Poshta is unavailable" }, { status: 502 });
  }
}
