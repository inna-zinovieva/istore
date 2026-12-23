import { cn } from "@/lib/utils";

// Outlines shown while a page waits for the database.
function Block({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-lg bg-tile motion-safe:animate-pulse", className)}
    />
  );
}

function LoadingText() {
  return (
    <p role="status" className="sr-only">
      Завантаження…
    </p>
  );
}

export function ProductSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <LoadingText />
      <Block className="aspect-[4/5]" />
      <div className="flex flex-col gap-6">
        <Block className="h-5 w-24" />
        <Block className="h-12 w-4/5" />
        <Block className="h-8 w-32" />
        <Block className="h-10 w-48" />
        <Block className="h-10 w-64" />
        <Block className="h-12" />
      </div>
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div>
      <LoadingText />
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <Block className="aspect-[4/5]" />
            <Block className="h-5 w-3/4" />
            <Block className="h-6 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <LoadingText />
      <Block className="h-10 w-48 bg-ink/10" />
      <Block className="h-64 bg-ink/10" />
    </div>
  );
}
