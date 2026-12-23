"use client";

import Image from "next/image";
import { colorHex, colorTint } from "@/lib/colors";
import { photoAtWidth } from "@/lib/photo-url";
import { cn } from "@/lib/utils";
import { Garment } from "./garment";

type Props = {
  url?: string;
  // Leave empty when the product name is written next to the photo
  alt?: string;
  // Without a photo, a drawing of this product in this color is shown
  name?: string;
  color?: string;
  // How wide the photo is on the page, so the browser loads a fitting size
  sizes: string;
  // For the main photo of a page: load it straight away
  eager?: boolean;
  className?: string;
};

export function ProductPhoto({ url, alt = "", name = "", color, sizes, eager, className }: Props) {
  return (
    <div
      className={cn(
        "relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-3xl bg-tile",
        className,
      )}
      style={{ backgroundColor: url ? undefined : colorTint(color) }}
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
        <span
          className="flex w-[85%] text-foreground/25"
          style={{ color: colorHex(color) ?? undefined }}
        >
          <Garment name={name} className="w-full" />
        </span>
      )}
    </div>
  );
}
