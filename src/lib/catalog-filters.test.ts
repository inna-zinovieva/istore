import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogHref, parseFilters } from "./catalog-filters";

const empty = parseFilters({});

test("uses defaults when there are no filters", () => {
  assert.deepEqual(empty, {
    audience: "", category: "", sizes: [], colors: [], minPrice: null, maxPrice: null, sort: "new", page: 1,
  });
  assert.equal(catalogHref(empty), "/catalog");
});

test("ignores invalid values", () => {
  const params = { for: "kids", min: "abc", max: "-5", sort: "toString", page: "0", size: ["", "M", "M"] };
  assert.deepEqual(parseFilters(params), { ...empty, sizes: ["M"] });
});

test("keeps every filter when building the address", () => {
  const filters = {
    audience: "women" as const, category: "futbolky", sizes: ["S", "M"], colors: ["чорний"],
    minPrice: 50000, maxPrice: 129950, sort: "cheap" as const, page: 3,
  };
  const params = new URL(catalogHref(filters), "http://x").searchParams;
  const read = Object.fromEntries([...params.keys()].map((key) => [key, params.getAll(key)]));
  assert.deepEqual(parseFilters(read), filters);
});
