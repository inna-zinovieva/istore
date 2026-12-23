import "server-only";
import { z } from "zod";
import { parseCloudinaryUrl, signFields } from "@/lib/cloudinary-url";

const API = "https://api.cloudinary.com/v1_1";

export function hasCloudinary() {
  return parseCloudinaryUrl(process.env.CLOUDINARY_URL) !== null;
}

function getAccount() {
  const account = parseCloudinaryUrl(process.env.CLOUDINARY_URL);
  if (!account) throw new Error("CLOUDINARY_URL is missing or incomplete");
  return account;
}

// Lets the browser upload one photo under this name. The secret stays on the server.
export function signUpload(publicId: string) {
  const { apiKey, apiSecret, cloud } = getAccount();
  const fields = {
    public_id: publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
    overwrite: "false",
    allowed_formats: "jpg,png,webp,avif,heic",
    // Very large photos are made smaller before saving
    transformation: "c_limit,h_2400,w_2400",
  };
  return {
    url: `${API}/${cloud}/image/upload`,
    fields: { ...fields, api_key: apiKey, signature: signFields(fields, apiSecret) },
  };
}

function request(path: string, method = "GET") {
  const { apiKey, apiSecret, cloud } = getAccount();
  const credentials = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");
  return fetch(`${API}/${cloud}/resources/image/upload${path}`, {
    method,
    headers: { Authorization: `Basic ${credentials}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
}

const resource = z.object({ secure_url: z.url({ protocol: /^https$/ }) });

// The address of an uploaded photo, or null if there is no such photo.
export async function getPhotoUrl(publicId: string) {
  const response = await request(`/${publicId}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Cloudinary: ${response.status} ${await response.text()}`);
  return resource.parse(await response.json()).secure_url;
}

// Photos that are already gone are not an error.
export async function deletePhotos(publicIds: string[]) {
  if (publicIds.length === 0) return;
  const query = new URLSearchParams(publicIds.map((id) => ["public_ids[]", id]));
  query.set("invalidate", "true");
  const response = await request(`?${query}`, "DELETE");
  if (!response.ok) throw new Error(`Cloudinary: ${response.status} ${await response.text()}`);
}
