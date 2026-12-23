import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPrice, parsePrice, priceToInput } from "./money";

test("reads prices as whole kopiykas", () => {
  assert.equal(parsePrice("899"), 89900);
  assert.equal(parsePrice("899,5"), 89950);
  assert.equal(parsePrice("1 299.05"), 129905);
  assert.equal(parsePrice("0,29"), 29);
});

test("rejects anything that is not a price", () => {
  for (const text of ["", "-5", "abc", "1,234,5", "10.999", "1e5", "99999999"]) {
    assert.equal(parsePrice(text), null, text);
  }
});

test("shows a saved price in the form unchanged", () => {
  for (const price of [0, 5, 50, 89900, 89950, 129905]) {
    assert.equal(parsePrice(priceToInput(price)), price);
  }
});

test("formats a price with the hryvnia sign", () => {
  assert.equal(formatPrice(129950).replace(/\s/g, " "), "1 299,50 ₴");
  assert.equal(formatPrice(500).replace(/\s/g, " "), "5,00 ₴");
});
