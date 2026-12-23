// Favorites are product ids, the latest first. Like the cart, they are saved
// in the browser, so shoppers need no account.

export const MAX_FAVORITES = 200;

export function isProductId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]{1,40}$/.test(value);
}

export function parseFavorites(json: string | null): string[] {
  let data: unknown;
  try {
    data = JSON.parse(json ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return [...new Set(data.filter(isProductId))].slice(0, MAX_FAVORITES);
}

// Adds or removes a product. Past the limit, the oldest favorite is dropped.
export function toggleFavorite(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter((value) => value !== id);
  return [id, ...ids].slice(0, MAX_FAVORITES);
}
