// Prices are whole kopiykas (100 = 1 UAH).

const whole = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("uk-UA", { minimumFractionDigits: 2 });

// 849 ₴, but 849,50 ₴. Adds the sign itself: the server and browsers disagree on "₴" or "грн".
export function formatPrice(kopiykas: number) {
  const amount = kopiykas % 100 === 0 ? whole : exact;
  return `${amount.format(kopiykas / 100)}\u00a0₴`;
}

// Text for a price input: 89950 becomes "899,50".
export function priceToInput(kopiykas: number) {
  const rest = kopiykas % 100;
  const hryvnias = String((kopiykas - rest) / 100);
  return rest ? `${hryvnias},${String(rest).padStart(2, "0")}` : hryvnias;
}

// Reads "899", "899,5" or "1 299.50". Returns null if it is not a valid price.
export function parsePrice(text: string) {
  const match = /^(\d{1,7})(?:[.,](\d{1,2}))?$/.exec(text.replace(/\s/g, ""));
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}
