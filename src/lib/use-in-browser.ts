"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

// False on the server and until the page is live. Before that, the cart and
// favorites are unknown, which is not the same as empty.
export function useInBrowser() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}
