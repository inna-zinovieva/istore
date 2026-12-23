import { XIcon } from "lucide-react";
import Link from "next/link";
import { catalogHref, type CatalogFilters } from "@/lib/catalog-filters";
import { formatPrice } from "@/lib/money";

// The chosen filters; pressing one removes it.
export function ActiveFilters({ filters }: { filters: CatalogFilters }) {
  const without = (change: Partial<CatalogFilters>) => catalogHref({ ...filters, page: 1, ...change });
  const { sizes, colors, minPrice, maxPrice } = filters;
  const chips = [
    ...sizes.map((size) => ({
      label: `Розмір ${size}`,
      href: without({ sizes: sizes.filter((value) => value !== size) }),
    })),
    ...colors.map((color) => ({
      label: color,
      href: without({ colors: colors.filter((value) => value !== color) }),
    })),
    ...(minPrice != null
      ? [{ label: `від ${formatPrice(minPrice)}`, href: without({ minPrice: null }) }]
      : []),
    ...(maxPrice != null
      ? [{ label: `до ${formatPrice(maxPrice)}`, href: without({ maxPrice: null }) }]
      : []),
  ];
  if (chips.length === 0) return null;

  return (
    <ul aria-label="Вибрані фільтри" className="flex flex-wrap gap-2">
      {chips.map(({ label, href }) => (
        <li key={label}>
          <Link
            href={href}
            className="flex h-8 items-center gap-1.5 rounded-full bg-ink pr-2 pl-3 text-sm text-white hover:bg-ink/85"
          >
            <span className="sr-only">Прибрати фільтр: </span>
            {label}
            <XIcon aria-hidden="true" className="size-3.5" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
