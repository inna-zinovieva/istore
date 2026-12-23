import type { Metadata } from "next";
import { FavoritesView } from "./favorites-view";

export const metadata: Metadata = { title: "Обране | Istore", robots: { index: false } };

export default function FavoritesPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-5xl leading-none font-extrabold uppercase">Обране</h1>
      <FavoritesView />
    </div>
  );
}
