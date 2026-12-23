// The cart holds only variant ids and quantities. Names, prices and stock are
// always read from the server, so an old cart never shows an old price.

export type CartItem = { id: string; quantity: number };

// Most units of one variant a shopper can order at once
export const MAX_QUANTITY = 10;
// Most different variants in one cart
export const MAX_ITEMS = 50;

export function isVariantId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]{1,40}$/.test(value);
}

// Reads a saved cart and drops anything that is not valid.
export function parseCart(json: string | null): CartItem[] {
  let data: unknown;
  try {
    data = JSON.parse(json ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const items = new Map<string, CartItem>();
  for (const entry of data) {
    const { id, quantity } = (entry ?? {}) as Partial<CartItem>;
    if (!isVariantId(id) || !Number.isInteger(quantity) || quantity! < 1) continue;
    items.set(id, { id, quantity: Math.min(quantity!, MAX_QUANTITY) });
  }
  return [...items.values()].slice(0, MAX_ITEMS);
}

// Adds one unit, up to the number available.
export function addItem(items: CartItem[], id: string, available: number): CartItem[] {
  const current = items.find((item) => item.id === id);
  if (!current) {
    return available > 0 && items.length < MAX_ITEMS ? [...items, { id, quantity: 1 }] : items;
  }
  return setQuantity(items, id, Math.max(current.quantity, Math.min(current.quantity + 1, available)));
}

export function setQuantity(items: CartItem[], id: string, quantity: number): CartItem[] {
  if (quantity < 1) return items.filter((item) => item.id !== id);
  return items.map((item) =>
    item.id === id ? { id, quantity: Math.min(quantity, MAX_QUANTITY) } : item,
  );
}
