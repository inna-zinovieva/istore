const letterSizes = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];

// All sizes that shoes can have
export const shoeSizes = Array.from({ length: 10 }, (_, index) => String(36 + index));

// Reads "s, m, L" as ["S", "M", "L"], without repeats.
export function parseSizes(text: string) {
  const sizes = text
    .split(/[,;\n]/)
    .map((size) => size.trim().replace(/\s+/g, " ").toUpperCase())
    .filter(Boolean);
  return [...new Set(sizes)];
}

// Letter sizes from small to large, then everything else (36, 38, 104-110).
export function compareSizes(a: string, b: string) {
  const [first, second] = [letterSizes.indexOf(a), letterSizes.indexOf(b)];
  if (first >= 0 && second >= 0) return first - second;
  if (first >= 0) return -1;
  if (second >= 0) return 1;
  return a.localeCompare(b, "uk", { numeric: true });
}
