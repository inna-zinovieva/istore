import assert from "node:assert/strict";
import { test } from "node:test";
import { pageAfterLogin } from "./after-login";

test("returns only to known pages", () => {
  assert.equal(pageAfterLogin("/checkout"), "/checkout");
  for (const next of [undefined, "", "//evil.com", "https://evil.com", "/admin", ["/checkout"]]) {
    assert.equal(pageAfterLogin(next), "/account");
  }
});
