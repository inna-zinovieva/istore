import assert from "node:assert/strict";
import { test } from "node:test";
import { addItem, MAX_ITEMS, parseCart, setQuantity } from "./cart";

test("drops anything invalid from a saved cart", () => {
  for (const json of [null, "", "{", "null", "{}", '"x"']) assert.deepEqual(parseCart(json), []);
  const saved = [null, 5, { id: "a", quantity: 0 }, { id: "b", quantity: 1.5 }, { id: "../x", quantity: 1 }];
  assert.deepEqual(parseCart(JSON.stringify([...saved, { id: "c", quantity: 99 }])), [
    { id: "c", quantity: 10 },
  ]);
});

test("adds units only up to the number available", () => {
  let items = addItem([], "a", 2);
  items = addItem(items, "a", 2);
  items = addItem(items, "a", 2);
  assert.deepEqual(items, [{ id: "a", quantity: 2 }]);
  assert.deepEqual(addItem([], "b", 0), []);
});

test("does not grow past the item limit", () => {
  const full = Array.from({ length: MAX_ITEMS }, (_, n) => ({ id: `v${n}`, quantity: 1 }));
  assert.equal(addItem(full, "new", 5), full);
});

test("changes and removes items", () => {
  const items = [{ id: "a", quantity: 1 }, { id: "b", quantity: 1 }];
  assert.deepEqual(setQuantity(items, "a", 3)[0], { id: "a", quantity: 3 });
  assert.deepEqual(setQuantity(items, "a", 0), [{ id: "b", quantity: 1 }]);
});
