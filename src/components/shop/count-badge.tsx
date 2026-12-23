export function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-track px-1.5 text-xs font-semibold text-white tabular-nums">
      {count}
    </span>
  );
}
