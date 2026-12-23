import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { test } from "node:test";
import { isSignedBy } from "./signature";

const make = () => {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const pem = publicKey.export({ type: "spki", format: "pem" });
  return { key: Buffer.from(pem).toString("base64"), privateKey };
};

test("accepts only the exact text signed with the right key", () => {
  const mono = make();
  const body = '{"invoiceId":"p2","status":"success"}';
  const signature = sign("sha256", Buffer.from(body), mono.privateKey).toString("base64");
  assert.equal(isSignedBy(mono.key, body, signature), true);
  assert.equal(isSignedBy(mono.key, body.replace("p2", "p3"), signature), false);
  assert.equal(isSignedBy(make().key, body, signature), false);
  assert.equal(isSignedBy(mono.key, body, ""), false);
  assert.equal(isSignedBy("not a key", body, signature), false);
});
