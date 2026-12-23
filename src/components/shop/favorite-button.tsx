"use client";

import { HeartIcon } from "lucide-react";
import { toggleFavorite } from "@/lib/favorites";
import { updateFavorites, useFavorites } from "@/lib/favorites-store";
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
      onClick={() => updateFavorites((ids) => toggleFavorite(ids, id))}
      className={cn(
        "flex cursor-pointer items-center justify-center gap-2 bg-white text-ink outline-none hover:text-track focus-visible:ring-3 focus-visible:ring-ring/50",
        withText ? "h-12 rounded-lg border font-medium" : "size-10 rounded-full shadow-sm",
        className,
      )}
    >
      <HeartIcon aria-hidden="true" className={cn("size-5", saved && "fill-track text-track")} />
      {withText && "В обране"}
    </button>
  );
}
