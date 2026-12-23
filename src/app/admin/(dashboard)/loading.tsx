import { AdminSkeleton } from "@/components/shop/skeletons";

// Shown while moving between admin sections. Every section folder needs its own
// loading.tsx: Next.js does not use the parent's one for these moves.
export default function Loading() {
  return <AdminSkeleton />;
}
