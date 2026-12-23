import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_FAVORITES, parseFavorites, toggleFavorite } from "./favorites";

test("drops anything invalid from saved favorites", () => {
  for (const json of [null, "", "{", "null", "{}", '"x"']) assert.deepEqual(parseFavorites(json), []);
  assert.deepEqual(parseFavorites('["a", "../x", 5, null, "a", "b"]'), ["a", "b"]);
});

test("adds a favorite first and removes it again", () => {
  const ids = toggleFavorite(["a"], "b");
  assert.deepEqual(ids, ["b", "a"]);
  assert.deepEqual(toggleFavorite(ids, "a"), ["b"]);
});

test("drops the oldest favorite past the limit", () => {
  const full = Array.from({ length: MAX_FAVORITES }, (_, n) => `p${n}`);
  const ids = toggleFavorite(full, "new");
  assert.equal(ids.length, MAX_FAVORITES);
  assert.equal(ids[0], "new");
  assert.ok(!ids.includes(full.at(-1)!));
});
