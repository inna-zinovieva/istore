"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

// Always open on wide screens, behind a button on phones.
export function FilterPanel({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button
        type="button"
        variant="outline"
        size="lg"
        aria-expanded={open}
        aria-controls="catalog-filters"
        onClick={() => setOpen(!open)}
        className="w-full md:hidden"
      >
        {open ? "Сховати фільтри" : "Фільтри"}
      </Button>
      <div id="catalog-filters" className={open ? "pt-4 md:pt-0" : "hidden md:block"}>
        {children}
      </div>
    </div>
  );
}
