// Pages a shopper can return to after signing in. Anything else is ignored,
// so a link cannot send them to another site.
const pages = ["/favorites", "/checkout"];

export function pageAfterLogin(next: unknown) {
  return pages.find((page) => page === next) ?? "/account";
}
