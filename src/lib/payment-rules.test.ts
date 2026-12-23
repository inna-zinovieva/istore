import assert from "node:assert/strict";
import { test } from "node:test";
import { paymentStatusFor, secondsToPay } from "./payment-rules";

test("gives an hour to pay and stops in the last minute", () => {
  const created = new Date("2026-01-01T10:00:00Z");
  const after = (minutes: number) => secondsToPay(created, created.getTime() + minutes * 60_000);
  assert.equal(after(0), 3600);
  assert.equal(after(59), 60);
  assert.equal(after(59.5), 0);
  assert.equal(after(120), 0);
});

test("only a successful invoice counts as paid", () => {
  assert.equal(paymentStatusFor("success"), "SUCCEEDED");
  for (const status of ["created", "processing", "hold", "something new"]) {
    assert.equal(paymentStatusFor(status), "PENDING", status);
  }
  assert.equal(paymentStatusFor("failure"), "FAILED");
  assert.equal(paymentStatusFor("expired"), "FAILED");
  assert.equal(paymentStatusFor("reversed"), "REFUNDED");
});
