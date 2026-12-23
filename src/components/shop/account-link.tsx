import { UserIcon } from "lucide-react";
import Link from "next/link";

export function AccountLink() {
  return (
    <Link
      href="/account"
      className="relative flex size-11 items-center justify-center rounded-full outline-none hover:bg-ink/5 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <UserIcon aria-hidden="true" className="size-5" />
      <span className="sr-only">Акаунт</span>
    </Link>
  );
}
