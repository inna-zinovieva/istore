import { cn } from "@/lib/utils";

export function PageTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="font-heading text-4xl leading-none font-extrabold break-words">{children}</h1>
  );
}

// A white card on the gray admin background.
export function Panel({
  title,
  className,
  children,
}: {
  title?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn("flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5", className)}
    >
      {title && <h2 className="font-semibold">{title}</h2>}
      {children}
    </section>
  );
}
