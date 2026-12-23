"use client";

import { useState } from "react";
import { ProductPhoto } from "@/components/shop/product-photo";
import { cn } from "@/lib/utils";

export function Gallery({
  photos,
  name,
  color,
}: {
  photos: { url: string }[];
  name: string;
  color?: string;
}) {
  const [selected, setSelected] = useState(0);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <ProductPhoto
        url={photos[selected]?.url}
        alt={name}
        name={name}
        color={color}
        sizes="(min-width: 1024px) 480px, (min-width: 768px) 50vw, 100vw"
        eager
      />
      {photos.length > 1 && (
        <ul className="grid grid-cols-5 gap-2">
          {photos.map(({ url }, index) => (
            <li key={url}>
              <button
                type="button"
                aria-label={`Показати фото ${index + 1}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className={cn(
                  "block w-full cursor-pointer rounded-lg outline-offset-2 focus-visible:outline-2",
                  index === selected && "ring-2 ring-foreground",
                )}
              >
                <ProductPhoto url={url} sizes="120px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
