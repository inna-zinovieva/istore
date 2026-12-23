// The full-width color at the top of the home page. It starts behind the header.
export function ShowcaseFrame({
  background,
  children,
}: {
  background?: string;
  children?: React.ReactNode;
}) {
  return (
    <section
      aria-label="Новинки сезону"
      className="mx-[calc(50%-50vw)] -mt-[calc(var(--header)+1rem)] bg-tile pt-[calc(var(--header)+0.5rem)] transition-colors duration-300 motion-reduce:transition-none"
      style={{ backgroundColor: background }}
    >
      <div className="mx-auto flex min-h-[44rem] w-full max-w-[90rem] flex-col px-4 pb-7 sm:px-6 lg:px-10">
        {children}
      </div>
    </section>
  );
}
