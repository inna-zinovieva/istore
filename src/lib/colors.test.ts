import assert from "node:assert/strict";
import { test } from "node:test";
import { colorHex } from "./colors";

test("finds common colors however they are typed", () => {
  assert.equal(colorHex(" Чорний "), "#1c1d20");
  assert.equal(colorHex("М’ятний"), colorHex("м'ятний"));
  assert.equal(colorHex("пісочний меланж"), null);
  assert.equal(colorHex(undefined), null);
});
