import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePhone } from "./phone";

test("reads Ukrainian phone numbers", () => {
  for (const text of ["0501234567", "+380501234567", " 380 (50) 123-45-67 "]) {
    assert.equal(parsePhone(text), "+380501234567", text);
  }
});

test("rejects other numbers and text", () => {
  for (const text of ["", "12345", "050123456", "+48501234567", "050123456a7", "05012345678"]) {
    assert.equal(parsePhone(text), null, text);
  }
});
