import assert from "node:assert/strict";
import { test } from "node:test";
import { compareSizes, parseSizes, shoeSizes } from "./sizes";

test("reads a list of sizes without repeats", () => {
  assert.deepEqual(parseSizes(" s, M ,m,, one  size"), ["S", "M", "ONE SIZE"]);
  assert.deepEqual(parseSizes(" , "), []);
});

test("sorts sizes from small to large", () => {
  const sizes = ["104", "XL", "40", "S", "XXS", "M", "38"];
  assert.deepEqual(sizes.sort(compareSizes), ["XXS", "S", "M", "XL", "38", "40", "104"]);
});

test("has shoe sizes from 36 to 45", () => {
  assert.equal(shoeSizes.length, 10);
  assert.deepEqual([shoeSizes[0], shoeSizes.at(-1)], ["36", "45"]);
});
