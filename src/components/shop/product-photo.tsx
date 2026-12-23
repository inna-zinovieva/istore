import { ShirtIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// Placeholder until product photos are added.
export function ProductPhoto({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex aspect-[4/5] items-center justify-center rounded-lg bg-muted", className)}
    >
      <ShirtIcon className="size-1/4 text-muted-foreground/40" strokeWidth={1} />
    </div>
  );
}
