"use client";

import { HeartIcon } from "lucide-react";
import Link from "next/link";
import { useFavorites } from "@/lib/favorites-store";
import { CountBadge } from "./count-badge";

export function FavoritesLink() {
  const count = useFavorites().length;
  return (
    <Link href="/favorites" className="flex items-center gap-2 underline-offset-4 hover:underline">
      <HeartIcon aria-hidden="true" className="size-5" />
      <span className="sr-only sm:not-sr-only">Обране</span>
      <CountBadge count={count} />
    </Link>
  );
}
