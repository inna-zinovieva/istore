// Colors are typed by hand in the admin area, so only common names are known.
const hexByName: Record<string, string> = {
  білий: "#f7f7f5",
  молочний: "#efe9dc",
  бежевий: "#d6c3a5",
  сірий: "#9a9ea3",
  графітовий: "#4a4e54",
  чорний: "#1c1d20",
  синій: "#234a9f",
  "темно-синій": "#1b2a4a",
  блакитний: "#8fbfe0",
  бірюзовий: "#2a9d9a",
  зелений: "#2f7d4f",
  хакі: "#6d7049",
  "м'ятний": "#a5d6c1",
  жовтий: "#f2c230",
  помаранчевий: "#e8772e",
  червоний: "#c22f2f",
  бордовий: "#6d1f2f",
  рожевий: "#e7a3b5",
  фіолетовий: "#6b4a9c",
  коричневий: "#6f4a35",
};

export function colorHex(name: string | undefined) {
  if (!name) return null;
  return hexByName[name.trim().toLowerCase().replace(/[’ʼ]/g, "'")] ?? null;
}
