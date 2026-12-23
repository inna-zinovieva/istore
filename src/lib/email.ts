// Sends emails through Resend (https://resend.com).

export function hasEmail() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

const ignore = "Якщо ви цього не робили, просто не зважайте на цей лист.";

function shopLink(path: string) {
  return new URL(path, process.env.BETTER_AUTH_URL).toString();
}

export function sendPasswordReset(email: string, token: string) {
  const link = shopLink(`/account/reset-password?token=${encodeURIComponent(token)}`);
  return send(
    email,
    "Новий пароль для Istore",
    `Щоб задати новий пароль, відкрийте посилання. Воно діє одну годину.\n\n${link}\n\n${ignore}`,
  );
}

export function sendEmailConfirmation(email: string, link: string) {
  return send(
    email,
    "Підтвердьте пошту для Istore",
    `Щоб завершити реєстрацію, відкрийте посилання. Воно діє одну годину.\n\n${link}\n\n${ignore}`,
  );
}

// Sent instead of an error on the page, so nobody can check who has an account.
export function sendAccountExists(email: string) {
  return send(
    email,
    "У вас уже є акаунт в Istore",
    `Хтось спробував зареєструватися з вашою поштою, але акаунт уже є.\n\nУвійти: ${shopLink("/account/login")}\nЗадати новий пароль: ${shopLink("/account/forgot-password")}\n\n${ignore}`,
  );
}

// A failed email is only logged: the answer on the page must not depend on it.
async function send(to: string, subject: string, text: string) {
  if (!hasEmail()) {
    // Never print emails on a real server: their links give access to accounts.
    if (process.env.NODE_ENV === "development") console.log(`Email "${subject}":\n${text}\n`);
    else console.error(`Email "${subject}" not sent: RESEND_API_KEY or EMAIL_FROM is not set`);
    return;
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok)
      console.error(`Email "${subject}" not sent: Resend answered ${response.status}`);
  } catch (error) {
    console.error(
      `Email "${subject}" not sent:`,
      error instanceof Error ? error.message : "unknown",
    );
  }
}
