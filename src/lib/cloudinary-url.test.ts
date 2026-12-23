import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCloudinaryUrl, signFields } from "./cloudinary-url";
import { photoAtWidth } from "./photo-url";

test("reads CLOUDINARY_URL and rejects the unfilled example", () => {
  assert.deepEqual(parseCloudinaryUrl("cloudinary://123:aB-c_1@my-cloud"), {
    apiKey: "123",
    apiSecret: "aB-c_1",
    cloud: "my-cloud",
  });
  for (const text of [undefined, "", "cloudinary://<your_api_key>:<your_api_secret>@my-cloud"]) {
    assert.equal(parseCloudinaryUrl(text), null);
  }
});

// The example from Cloudinary's documentation
test("signs fields the way Cloudinary expects", () => {
  const fields = {
    timestamp: "1315060510",
    public_id: "sample_image",
    eager: "w_400,h_300,c_pad|w_260,h_200,c_crop",
  };
  assert.equal(signFields(fields, "abcd"), "bfd09f95f331f558cbd1320e67aa8d488770583e");
});

test("asks for a photo in the needed size", () => {
  assert.equal(
    photoAtWidth("https://res.cloudinary.com/c/image/upload/v1/a/b.jpg", 640),
    "https://res.cloudinary.com/c/image/upload/f_auto,q_auto,c_limit,w_640/v1/a/b.jpg",
  );
});
