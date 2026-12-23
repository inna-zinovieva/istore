import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col gap-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Сторінку не знайдено</h1>
      <p>
        Можливо, товар уже не продається.{" "}
        <Link href="/catalog" className="underline underline-offset-4">
          Перейти до каталогу
        </Link>
      </p>
    </div>
  );
}
