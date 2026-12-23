import assert from "node:assert/strict";
import { test } from "node:test";
import { branchNumber, cleanQuery } from "./delivery-search";

test("cleans what the shopper typed", () => {
  assert.equal(cleanQuery("  Кам’янка   Бузька "), "кам'янка бузька");
  assert.equal(cleanQuery(null), "");
  assert.equal(cleanQuery("а".repeat(80)).length, 50);
});

test("recognises a branch number", () => {
  for (const text of ["12", "№12", "№ 12", "відділення №12", "поштомат 12"]) {
    assert.equal(branchNumber(text), "12", text);
  }
  for (const text of ["", "хрещатик 12", "12а", "вул. 12"]) {
    assert.equal(branchNumber(text), null, text);
  }
});
