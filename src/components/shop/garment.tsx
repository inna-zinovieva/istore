const shapes = {
  tee: "M34 14 12 26l8 20 12-5v45h36V41l12 5 8-20-22-12c-3 6-9 9-16 9s-13-3-16-9Z",
  hoodie:
    "M36 18c0-16 28-16 28 0l14 7c4 14 7 32 8 52l-12 2-6-32v41H32V47l-6 32-12-2c1-20 4-38 8-52l14-7Z",
  pants: "M33 10h34l6 78H57l-7-48-7 48H27l6-78Z",
  shorts: "M29 26h42l9 40-25 5-5-19-5 19-25-5 9-40Z",
};

// Lines and shadows on top of the shape
const details: Partial<Record<keyof typeof shapes, string>> = {
  hoodie: "M40 19c0-10 20-10 20 0 0 6-5 11-10 13-5-2-10-7-10-13ZM40 66h20l4 14H36l4-14Z",
};

function shapeFor(name: string): keyof typeof shapes {
  const text = name.toLowerCase();
  if (/шорт/.test(text)) return "shorts";
  if (/легін|лосин|штан|джогер|тайтс/.test(text)) return "pants";
  if (/худі|кофт|куртк|вітрівк|світшот|толстовк|лонгслів/.test(text)) return "hoodie";
  return "tee";
}

// A simple drawing for products without a photo and for category tiles.
// The shape is guessed from the name; the color comes from "color" in CSS.
export function Garment({ name, className }: { name: string; className?: string }) {
  const shape = shapeFor(name);
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <path
        d={shapes[shape]}
        fill="currentColor"
        stroke="rgb(0 0 0 / 0.18)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {details[shape] && <path d={details[shape]} fill="rgb(0 0 0 / 0.22)" />}
    </svg>
  );
}
