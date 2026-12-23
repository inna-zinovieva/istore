export function AccountPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 py-6">
      <h1 className="font-heading text-5xl leading-none font-extrabold uppercase">{title}</h1>
      {children}
    </div>
  );
}
