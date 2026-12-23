export function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-xs font-semibold text-white tabular-nums">
      {count}
    </span>
  );
}
