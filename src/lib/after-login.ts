// Pages a shopper can return to after signing in. Anything else is ignored,
// so a link cannot send them to another site.
const pages = ["/favorites", "/checkout"];

// Where the link in the confirmation email leads
export function confirmedPage(next: string) {
  return `/account/login?confirmed=1&next=${next}`;
}

export function pageAfterLogin(next: unknown) {
  return pages.find((page) => page === next) ?? "/account";
}
