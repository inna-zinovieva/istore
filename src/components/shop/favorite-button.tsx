"use client";

import { HeartIcon } from "lucide-react";
import { toggleSaved, useFavorites } from "@/lib/favorites-store";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  name: string;
  // Shows the text next to the heart, for the product page
  withText?: boolean;
  className?: string;
};

export function FavoriteButton({ id, name, withText, className }: Props) {
  const saved = useFavorites().includes(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={withText ? undefined : `В обране: ${name}`}
      onClick={() => toggleSaved(id)}
      className={cn(
        "flex cursor-pointer items-center justify-center gap-2 bg-white text-ink outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        withText
          ? "h-12 rounded-2xl border border-ink font-medium"
          : "size-10 rounded-full bg-white/80",
        className,
      )}
    >
      <HeartIcon aria-hidden="true" className={cn("size-5", saved && "fill-ink text-ink")} />
      {withText && "В обране"}
    </button>
  );
}
