import { findAudience, type AudienceSlug } from "./audiences";
import { parsePrice, priceToInput } from "./money";

export const sortLabels = {
  new: "Спочатку нові",
  cheap: "Спочатку дешевші",
  expensive: "Спочатку дорожчі",
};
export type Sort = keyof typeof sortLabels;

export type CatalogFilters = {
  // Men or women; empty shows both
  audience: AudienceSlug | "";
  category: string;
  sizes: string[];
  colors: string[];
  minPrice: number | null;
  maxPrice: number | null;
  sort: Sort;
  page: number;
};

export type SearchParams = Record<string, string | string[] | undefined>;

function list(value: string | string[] | undefined) {
  return [...new Set([value ?? []].flat().filter(Boolean))].slice(0, 50);
}

// Reads filters from the address bar. Anything invalid is ignored.
export function parseFilters(params: SearchParams): CatalogFilters {
  const first = (name: string) => list(params[name])[0] ?? "";
  const sort = first("sort");
  const page = first("page");
  return {
    audience: findAudience(first("for"))?.slug ?? "",
    category: first("category"),
    sizes: list(params.size),
    colors: list(params.color),
    minPrice: parsePrice(first("min")),
    maxPrice: parsePrice(first("max")),
    sort: Object.hasOwn(sortLabels, sort) ? (sort as Sort) : "new",
    page: /^[1-9]\d{0,3}$/.test(page) ? Number(page) : 1,
  };
}

// The address for these filters, without empty or default values.
export function catalogHref(filters: Partial<CatalogFilters>) {
  const params = new URLSearchParams();
  if (filters.audience) params.set("for", filters.audience);
  if (filters.category) params.set("category", filters.category);
  filters.sizes?.forEach((size) => params.append("size", size));
  filters.colors?.forEach((color) => params.append("color", color));
  if (filters.minPrice != null) params.set("min", priceToInput(filters.minPrice));
  if (filters.maxPrice != null) params.set("max", priceToInput(filters.maxPrice));
  if (filters.sort && filters.sort !== "new") params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params.size ? `/catalog?${params}` : "/catalog";
}
