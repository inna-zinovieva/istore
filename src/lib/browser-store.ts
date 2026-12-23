"use client";

import { useSyncExternalStore } from "react";

// A list saved in this browser and shared by all its tabs.
// "parse" must drop anything invalid, because visitors can edit saved data.
export function createBrowserStore<T>(key: string, parse: (json: string | null) => T[]) {
  const empty: T[] = [];
  const listeners = new Set<() => void>();
  let savedJson: string | null = null;
  let items = empty;

  function read() {
    let json: string | null = null;
    try {
      json = localStorage.getItem(key);
    } catch {
      // Storage is blocked, so the list lasts until the page is closed.
      return items;
    }
    // Keep the same array until the saved list changes, as React requires.
    if (json !== savedJson) {
      savedJson = json;
      items = parse(json);
    }
    return items;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    // Fires when the list changes in another tab
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  }

  function update(change: (items: T[]) => T[]) {
    items = change(read());
    const json = JSON.stringify(items);
    try {
      localStorage.setItem(key, json);
      savedJson = json;
    } catch {
      // Storage is blocked or full; see read().
    }
    listeners.forEach((listener) => listener());
  }

  function useItems() {
    return useSyncExternalStore(subscribe, read, () => empty);
  }

  return { read, update, useItems };
}
