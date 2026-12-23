import type { Audience } from "@/generated/prisma/enums";

// The main sections of the shop, in the order they are shown.
// "slug" is used in addresses: /catalog?for=men
export const audiences = [
  { value: "MEN", slug: "men", name: "Чоловіки" },
  { value: "WOMEN", slug: "women", name: "Жінки" },
] as const satisfies { value: Audience; slug: string; name: string }[];

export type AudienceSlug = (typeof audiences)[number]["slug"];

export function findAudience(slug: string) {
  return audiences.find((audience) => audience.slug === slug);
}

// "Чоловіки", "Жінки" or "Чоловіки, Жінки"
export function audienceNames(values: Audience[]) {
  return audiences
    .filter(({ value }) => values.includes(value))
    .map(({ name }) => name)
    .join(", ");
}
