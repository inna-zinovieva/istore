"use client";

import { ShirtIcon } from "lucide-react";
import Image from "next/image";
import { photoAtWidth } from "@/lib/photo-url";
import { cn } from "@/lib/utils";

type Props = {
  url?: string;
  // Leave empty when the product name is written next to the photo
  alt?: string;
  // How wide the photo is on the page, so the browser loads a fitting size
  sizes: string;
  // For the main photo of a page: load it straight away
  eager?: boolean;
  className?: string;
};

export function ProductPhoto({ url, alt = "", sizes, eager, className }: Props) {
  return (
    <div
      className={cn(
        "relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-muted",
        className,
      )}
    >
      {url ? (
        <Image
          src={url}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          loader={({ src, width }) => photoAtWidth(src, width)}
          className="object-cover"
        />
      ) : (
        <ShirtIcon
          aria-hidden="true"
          className="size-1/4 text-muted-foreground/40"
          strokeWidth={1}
        />
      )}
    </div>
  );
}
