import assert from "node:assert/strict";
import { test } from "node:test";
import { compareSizes, parseSizes } from "./sizes";

test("reads a list of sizes without repeats", () => {
  assert.deepEqual(parseSizes(" s, M ,m,, one  size"), ["S", "M", "ONE SIZE"]);
  assert.deepEqual(parseSizes(" , "), []);
});

test("sorts sizes from small to large", () => {
  const sizes = ["104", "XL", "40", "S", "XXS", "M", "38"];
  assert.deepEqual(sizes.sort(compareSizes), ["XXS", "S", "M", "XL", "38", "40", "104"]);
});
