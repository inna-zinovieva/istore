import { createPublicKey, verify } from "node:crypto";

// Checks that monobank really sent this text. The key arrives as base64 of a PEM file.
export function isSignedBy(publicKey: string, body: string, signature: string) {
  try {
    const key = createPublicKey(Buffer.from(publicKey, "base64"));
    return verify("sha256", Buffer.from(body), key, Buffer.from(signature, "base64"));
  } catch {
    return false;
  }
}
