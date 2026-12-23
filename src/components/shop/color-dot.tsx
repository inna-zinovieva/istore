import { colorHex } from "@/lib/colors";

// Shows nothing for colors we do not know; the name is always written nearby.
export function ColorDot({ name }: { name: string }) {
  const color = colorHex(name);
  if (!color) return null;
  return (
    <span
      aria-hidden="true"
      className="size-3.5 shrink-0 rounded-full border border-black/20"
      style={{ backgroundColor: color }}
    />
  );
}
