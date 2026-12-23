// Adds demo products to the development database, or removes them again.
// Everything it creates has an address starting with "demo--". The admin area
// never makes such addresses, so your own products are not affected.
import { config } from "dotenv";
import type { Audience } from "../src/generated/prisma/enums";

config({ path: [".env.local", ".env"], quiet: true });

const PREFIX = "demo--";
const men: Audience[] = ["MEN"];
const women: Audience[] = ["WOMEN"];
const everyone: Audience[] = ["MEN", "WOMEN"];
const letters = ["XS", "S", "M", "L", "XL"];

const catalog = [
  {
    slug: "futbolky",
    name: "Футболки",
    products: [
      { slug: "run", for: everyone, name: "Футболка для бігу", price: 899, colors: ["білий", "синій"] },
      { slug: "basic", for: men, name: "Футболка базова", price: 649, colors: ["чорний", "сірий", "хакі"] },
      { slug: "top", for: women, name: "Топ для тренувань", price: 799, colors: ["рожевий", "чорний"] },
    ],
  },
  {
    slug: "khudi",
    name: "Худі та куртки",
    products: [
      { slug: "hoodie", for: everyone, name: "Худі з капюшоном", price: 1899, colors: ["графітовий", "м'ятний"] },
      { slug: "windbreaker", for: men, name: "Куртка-вітрівка", price: 2499, colors: ["помаранчевий", "темно-синій"] },
      { slug: "zip", for: women, name: "Кофта на блискавці", price: 1699, colors: ["зелений"] },
    ],
  },
  {
    slug: "lehinsy",
    name: "Легінси та штани",
    products: [
      { slug: "leggings", for: women, name: "Легінси з високою талією", price: 1299, colors: ["чорний", "бордовий"] },
      { slug: "joggers", for: men, name: "Штани-джогери", price: 1499, colors: ["сірий", "чорний"] },
      { slug: "thermal", for: women, name: "Легінси утеплені", price: 1599, colors: ["темно-синій"] },
    ],
  },
  {
    slug: "shorty",
    name: "Шорти",
    products: [
      { slug: "run-shorts", for: men, name: "Шорти для бігу", price: 849, colors: ["синій", "чорний"] },
      { slug: "gym-shorts", for: men, name: "Шорти для залу", price: 949, colors: ["графітовий"] },
      { slug: "bike-shorts", for: women, name: "Шорти-велосипедки", price: 749, colors: ["фіолетовий", "чорний"] },
    ],
  },
];

async function main() {
  const command = process.argv[2];
  if (command !== "add" && command !== "remove") throw new Error("Use: add or remove");
  if (process.env.NEON_BRANCH !== "dev") {
    throw new Error("Demo products are only for the dev database. Run: neon checkout dev");
  }
  const { db } = await import("../src/lib/db");
  const demo = { slug: { startsWith: PREFIX } };

  try {
    if (command === "remove") {
      const products = await db.product.deleteMany({ where: demo });
      // A demo category stays if you put your own product in it
      const categories = await db.category.deleteMany({ where: { ...demo, products: { none: {} } } });
      console.log(`Removed: ${products.count} products, ${categories.count} categories`);
      return;
    }

    let added = 0;
    for (const { slug, name, products } of catalog) {
      const category = await db.category.upsert({
        where: { slug: PREFIX + slug },
        update: {},
        create: { slug: PREFIX + slug, name },
      });
      for (const [index, product] of products.entries()) {
        const productSlug = PREFIX + product.slug;
        if (await db.product.count({ where: { slug: productSlug } })) continue;
        await db.product.create({
          data: {
            slug: productSlug,
            audiences: product.for,
            name: product.name,
            description: "Демонстраційний товар, щоб побачити, як виглядає магазин.",
            price: product.price * 100,
            status: "ACTIVE",
            // One product in each category looks new
            createdAt: new Date(Date.now() - (index === 0 ? 1 : 30) * 24 * 60 * 60 * 1000),
            categoryId: category.id,
            variants: {
              create: product.colors.flatMap((color, colorIndex) =>
                letters.map((size, sizeIndex) => ({
                  color,
                  size,
                  sku: `${productSlug}-${colorIndex + 1}-${size}`.toUpperCase(),
                  // Some sizes are sold out, as in a real shop
                  stock: (index + colorIndex + sizeIndex) % 4 === 3 ? 0 : 3 + sizeIndex,
                })),
              ),
            },
          },
        });
        added++;
      }
    }
    console.log(`Added: ${added} products`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
