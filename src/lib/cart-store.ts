"use client";

import { createBrowserStore } from "./browser-store";
import { parseCart } from "./cart";

const store = createBrowserStore("istore-cart", parseCart);

export const updateCart = store.update;
export const useCart = store.useItems;
