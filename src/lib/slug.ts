// Official Ukrainian transliteration; some letters differ at the start of a word.
const letters: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z",
  и: "y", і: "i", ї: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh",
  щ: "shch", ь: "", ю: "iu", я: "ia",
};
const wordStart: Record<string, string> = { є: "ye", ї: "yi", й: "y", ю: "yu", я: "ya" };

export function slugify(text: string) {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’ʼ`]/g, "")
    .replace(/зг/g, "zgh")
    .replace(/(?<![\p{L}])[єїйюя]/gu, (letter) => wordStart[letter])
    .replace(/[а-яєіїґ]/g, (letter) => letters[letter] ?? "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");
}

// Adds -2, -3 and so on until the value is free.
export async function firstFree(base: string, isTaken: (value: string) => Promise<boolean>) {
  let value = base;
  for (let n = 2; await isTaken(value); n++) value = `${base}-${n}`;
  return value;
}
