import { hasEmail } from "@/lib/email";

// Shown only while developing without an email service.
export function EmailNote() {
  if (process.env.NODE_ENV !== "development" || hasEmail()) return null;
  return (
    <p className="rounded-2xl bg-tile p-4 text-sm">
      Режим розробки: пошту ще не налаштовано, тому лист із посиланням з’явиться в терміналі.
    </p>
  );
}
