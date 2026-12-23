// Sends emails through Resend (https://resend.com).

export function hasEmail() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendPasswordReset(email: string, token: string) {
  const link = new URL("/account/reset-password", process.env.BETTER_AUTH_URL);
  link.searchParams.set("token", token);

  if (!hasEmail()) {
    // Never print links on a real server: a link gives access to the account.
    if (process.env.NODE_ENV === "development") console.log(`Password reset link: ${link}`);
    else console.error("Password reset email not sent: RESEND_API_KEY or EMAIL_FROM is not set");
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Новий пароль для Istore",
      text: `Щоб задати новий пароль, відкрийте посилання. Воно діє одну годину.\n\n${link}\n\nЯкщо ви цього не просили, нічого не робіть.`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) console.error(`Password reset email not sent: Resend answered ${response.status}`);
}
