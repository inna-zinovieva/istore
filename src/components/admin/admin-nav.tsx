"use client";

import { LayoutDashboardIcon, ReceiptTextIcon, ShirtIcon, TagsIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Огляд", Icon: LayoutDashboardIcon },
  { href: "/admin/orders", label: "Замовлення", Icon: ReceiptTextIcon },
  { href: "/admin/products", label: "Товари", Icon: ShirtIcon },
  { href: "/admin/categories", label: "Категорії", Icon: TagsIcon },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Адмін-панель"
      className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:px-0"
    >
      {links.map(({ href, label, Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="flex h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-white/75 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-3 focus-visible:ring-white/50 aria-[current=page]:bg-track aria-[current=page]:text-white"
          >
            <Icon aria-hidden="true" className="size-4 max-sm:hidden" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
