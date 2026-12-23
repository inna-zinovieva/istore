"use client";

import { createBrowserStore } from "./browser-store";
import { parseFavorites, toggleFavorite } from "./favorites";

// The list is always kept in the browser, so hearts react at once. For a
// signed-in shopper every change is also saved to the account.
const store = createBrowserStore("istore-favorites", parseFavorites);
// Whose account the list in this browser belongs to: at most one id
const owner = createBrowserStore("istore-favorites-owner", parseFavorites);

export const useFavorites = store.useItems;

let queue: Promise<unknown> = Promise.resolve();
let changes = 0;

async function send(method: "GET" | "POST" | "DELETE", ids?: string[]): Promise<string[]> {
  const response = await fetch("/api/account/favorites", {
    method,
    body: ids && JSON.stringify({ ids }),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

// Requests run one after another, so quick clicks are saved in the right order.
function sync(method: "GET" | "POST" | "DELETE", ids?: string[]) {
  const before = changes;
  const request = queue.then(async () => {
    const saved = await send(method, ids);
    // A newer change has its own request, which will bring the full list
    if (before === changes) store.update(() => saved);
  });
  queue = request.catch(() => {});
  return request;
}

function save(method: "POST" | "DELETE", ids: string[]) {
  if (owner.read().length === 0) return;
  changes++;
  // If saving fails, show what the account really holds
  sync(method, ids).catch(() => sync("GET").catch(() => {}));
}

export function toggleSaved(id: string) {
  const adding = !store.read().includes(id);
  store.update((ids) => toggleFavorite(ids, id));
  save(adding ? "POST" : "DELETE", [id]);
}

export function removeSaved(gone: string[]) {
  store.update((ids) => ids.filter((id) => !gone.includes(id)));
  save("DELETE", gone);
}

// Called when it is known who is signed in; null means nobody.
export async function connectAccount(userId: string | null) {
  const [previous] = owner.read();
  if (!userId) {
    // After signing out, the list must not stay for the next person
    if (previous) {
      store.update(() => []);
      owner.update(() => []);
    }
    return;
  }
  // Hearts pressed before signing in move to the account
  const guestIds = previous ? [] : store.read();
  if (previous && previous !== userId) store.update(() => []);
  await sync(guestIds.length > 0 ? "POST" : "GET", guestIds.length > 0 ? guestIds : undefined);
  owner.update(() => [userId]);
}
