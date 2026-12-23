"use client";

import { HeartIcon } from "lucide-react";
import Link from "next/link";
import { useFavorites } from "@/lib/favorites-store";
import { CountBadge } from "./count-badge";

export function FavoritesLink() {
  const count = useFavorites().length;
  return (
    <Link
      href="/favorites"
      className="relative flex size-11 items-center justify-center rounded-full outline-none hover:bg-ink/5 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <HeartIcon aria-hidden="true" className="size-5" />
      <span className="sr-only">Обране</span>
      <CountBadge count={count} />
    </Link>
  );
}
