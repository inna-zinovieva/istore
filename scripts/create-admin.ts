// Creates an admin, or sets a new password for an existing one.
import { config } from "dotenv";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

config({ path: [".env.local", ".env"], quiet: true });

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });

async function askHidden(question: string) {
  process.stdout.write(question);
  hidden = true;
  const answer = await rl.question("");
  hidden = false;
  process.stdout.write("\n");
  return answer;
}

async function main() {
  // Loaded here because they read the settings above.
  const { auth } = await import("../src/lib/auth");
  const { db } = await import("../src/lib/db");

  try {
    console.log(`Database branch: ${process.env.NEON_BRANCH ?? "unknown"}`);
    const email = (await rl.question("Admin email: ")).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("That is not a valid email.");
    const password = await askHidden("Password (12 to 128 characters, not shown): ");
    if (password.length < 12 || password.length > 128) {
      throw new Error("The password must be 12 to 128 characters.");
    }
    if ((await askHidden("Repeat password: ")) !== password) {
      throw new Error("The passwords do not match.");
    }

    const { password: passwords } = await auth.$context;
    const hash = await passwords.hash(password);

    await db.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email },
        update: { role: "admin", emailVerified: true },
        create: {
          id: crypto.randomUUID(),
          email,
          name: email.split("@")[0],
          role: "admin",
          emailVerified: true,
        },
      });
      await tx.account.deleteMany({ where: { userId: user.id, providerId: "credential" } });
      await tx.account.create({
        data: {
          id: crypto.randomUUID(),
          accountId: user.id,
          providerId: "credential",
          userId: user.id,
          password: hash,
        },
      });
      // A new password signs out every device.
      await tx.session.deleteMany({ where: { userId: user.id } });
    });
    console.log(`Admin ready: ${email}`);
  } finally {
    await db.$disconnect();
  }
}

main()
  .catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => rl.close());
