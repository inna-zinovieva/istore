import { createHash } from "node:crypto";

// CLOUDINARY_URL looks like cloudinary://API_KEY:API_SECRET@CLOUD_NAME
export function parseCloudinaryUrl(text: string | undefined) {
  const match = /^cloudinary:\/\/(\d+):([\w-]+)@([\w-]+)$/.exec(text?.trim() ?? "");
  return match && { apiKey: match[1], apiSecret: match[2], cloud: match[3] };
}

// Cloudinary's rule: the fields in alphabetical order, then the secret.
export function signFields(fields: Record<string, string>, apiSecret: string) {
  const text = Object.keys(fields)
    .sort()
    .map((name) => `${name}=${fields[name]}`)
    .join("&");
  return createHash("sha1").update(text + apiSecret).digest("hex");
}
