import assert from "node:assert/strict";
import { test } from "node:test";
import { firstFree, slugify } from "./slug";

test("transliterates Ukrainian names", () => {
  assert.equal(slugify("Футболка чоловіча «Біг»"), "futbolka-cholovicha-bih");
  assert.equal(slugify("Єдина їжа й юний м’яч"), "yedyna-yizha-y-yunyi-miach");
  assert.equal(slugify("Згорток"), "zghortok");
});

test("keeps Latin text and drops accents and symbols", () => {
  assert.equal(slugify("  Nike Air Zoom 2.0! "), "nike-air-zoom-2-0");
  assert.equal(slugify("Café"), "cafe");
  assert.equal(slugify("!!!"), "");
});

test("adds a number when the value is taken", async () => {
  const taken = new Set(["top", "top-2"]);
  assert.equal(await firstFree("top", async (v) => taken.has(v)), "top-3");
  assert.equal(await firstFree("new", async (v) => taken.has(v)), "new");
});
