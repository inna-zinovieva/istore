import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { branchNumber } from "@/lib/delivery-search";

const LIMIT = 20;

const reply = z.object({
  success: z.boolean(),
  data: z.array(z.unknown()),
  errors: z.array(z.string()),
});

// Address search works without a key. NOVA_POSHTA_API_KEY is optional and only
// ties the requests to the shop's own account.
async function request(calledMethod: string, methodProperties: Record<string, string>) {
  const response = await fetch("https://api.novaposhta.ua/v2.0/json/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apiKey: process.env.NOVA_POSHTA_API_KEY ?? "",
      modelName: "AddressGeneral",
      calledMethod,
      methodProperties,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Nova Poshta ${calledMethod}: ${response.status}`);
  const { success, data, errors } = reply.parse(await response.json());
  if (success) return data;
  // Latin letters and other unsuitable text: nothing is found
  if (errors.some((error) => error.includes("invalid characters"))) return [];
  throw new Error(`Nova Poshta ${calledMethod}: ${errors.join(", ")}`);
}

export type City = { id: string; name: string; hasBranches: boolean; hasCourier: boolean };

const settlements = z.object({
  Addresses: z.array(
    z.object({
      Present: z.string(),
      DeliveryCity: z.string(),
      Warehouses: z.number(),
      AddressDeliveryAllowed: z.boolean(),
    }),
  ),
});

export async function findCities(query: string): Promise<City[]> {
  "use cache";
  cacheLife("hours");
  const [found] = await request("searchSettlements", {
    CityName: query,
    Limit: String(LIMIT),
    Page: "1",
  });
  if (!found) return [];
  return settlements.parse(found).Addresses.map((city) => ({
    id: city.DeliveryCity,
    name: city.Present,
    hasBranches: city.Warehouses > 0,
    hasCourier: city.AddressDeliveryAllowed,
  }));
}

export type Branch = { id: string; name: string };

const warehouse = z.object({
  Ref: z.string(),
  Description: z.string(),
  WarehouseStatus: z.string(),
  DenyToSelect: z.string(),
});

export async function findBranches(cityId: string, query: string): Promise<Branch[]> {
  "use cache";
  cacheLife("hours");
  const search = { CityRef: cityId, Limit: String(LIMIT), Page: "1" };
  const number = branchNumber(query);
  const lists = await Promise.all([
    // The exact number comes first: "1" also matches 10, 11 and house numbers
    number ? request("getWarehouses", { ...search, WarehouseId: number }) : [],
    request("getWarehouses", { ...search, FindByString: number ?? query }),
  ]);
  const branches = new Map<string, Branch>();
  for (const branch of z.array(warehouse).parse(lists.flat())) {
    if (branch.WarehouseStatus !== "Working" || branch.DenyToSelect === "1") continue;
    branches.set(branch.Ref, { id: branch.Ref, name: branch.Description });
  }
  return [...branches.values()];
}
