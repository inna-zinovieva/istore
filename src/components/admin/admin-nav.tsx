"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Огляд" },
  { href: "/admin/orders", label: "Замовлення" },
  { href: "/admin/products", label: "Товари" },
  { href: "/admin/categories", label: "Категорії" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Адмін-панель" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {links.map(({ href, label }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn("hover:text-foreground", active ? "font-medium" : "text-muted-foreground")}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
