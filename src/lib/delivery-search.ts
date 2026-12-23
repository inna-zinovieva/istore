export const MIN_CITY_QUERY = 2;

// Nova Poshta only finds names with a plain apostrophe, but phones type a curly one.
export function cleanQuery(text: string | null) {
  return (text ?? "")
    .replace(/[’‘ʼ`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .slice(0, 50);
}

// "12", "№12" and "Відділення №12" all mean the branch with this number.
export function branchNumber(query: string) {
  return /^(?:(?:відділення|пункт|поштомат)\s*)?№?\s*(\d{1,6})$/i.exec(query)?.[1] ?? null;
}
