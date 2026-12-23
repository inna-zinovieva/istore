import { cn } from "@/lib/utils";

// Outlines shown while a page waits for the database.
function Block({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-2xl bg-tile motion-safe:animate-pulse", className)}
    />
  );
}

export function LoadingText() {
  return (
    <p role="status" className="sr-only">
      Завантаження…
    </p>
  );
}

export function ProductSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
      <LoadingText />
      <Block className="aspect-[4/5] rounded-3xl" />
      <div className="flex flex-col gap-6 lg:max-w-lg">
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

export function GridSkeleton({ wide }: { wide?: boolean }) {
  return (
    <div>
      <LoadingText />
      <div className={cn("grid grid-cols-2 gap-3 md:grid-cols-3", wide && "lg:grid-cols-4")}>
        {Array.from({ length: 8 }, (_, index) => (
          <Block key={index} className="aspect-[2/3] rounded-3xl" />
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
