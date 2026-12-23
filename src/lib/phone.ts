// Turns "050 123-45-67" or "+380501234567" into "+380501234567".
// Returns null if it is not a Ukrainian phone number.
export function parsePhone(text: string) {
  if (!/^\+?[\d\s()-]+$/.test(text.trim())) return null;
  const match = /^(?:380|0)(\d{9})$/.exec(text.replace(/\D/g, ""));
  return match ? `+380${match[1]}` : null;
}
