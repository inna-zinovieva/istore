"use client";

import { useSyncExternalStore } from "react";
import { parseCart, type CartItem } from "./cart";

const KEY = "istore-cart";
const empty: CartItem[] = [];
const listeners = new Set<() => void>();
let savedJson: string | null = null;
let items = empty;

function read() {
  let json: string | null = null;
  try {
    json = localStorage.getItem(KEY);
  } catch {
    // Storage is blocked, so the cart lasts until the page is closed.
    return items;
  }
  // Keep the same array until the saved cart changes, as React requires.
  if (json !== savedJson) {
    savedJson = json;
    items = parseCart(json);
  }
  return items;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Fires when the cart changes in another tab
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function updateCart(change: (items: CartItem[]) => CartItem[]) {
  items = change(read());
  const json = JSON.stringify(items);
  try {
    localStorage.setItem(KEY, json);
    savedJson = json;
  } catch {
    // Storage is blocked or full; see read().
  }
  listeners.forEach((listener) => listener());
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => empty);
}
