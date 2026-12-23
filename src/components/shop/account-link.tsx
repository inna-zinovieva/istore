import { UserIcon } from "lucide-react";
import Link from "next/link";

export function AccountLink() {
  return (
    <Link href="/account" className="flex items-center gap-2 underline-offset-4 hover:underline">
      <UserIcon aria-hidden="true" className="size-5" />
      <span className="sr-only sm:not-sr-only">Акаунт</span>
    </Link>
  );
}
