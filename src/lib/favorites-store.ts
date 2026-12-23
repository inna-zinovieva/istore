"use client";

import { createBrowserStore } from "./browser-store";
import { parseFavorites } from "./favorites";

const store = createBrowserStore("istore-favorites", parseFavorites);

export const updateFavorites = store.update;
export const useFavorites = store.useItems;
