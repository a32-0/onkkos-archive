export const MAP = "/system";
export const PAGE_COOKIE = "wf_page";
const BEFORE_AN_ACCOUNT = ["/", "/connect", "/connect/find-your-id"];

export function pageOf(url: string, origin: string): string | null {
  const address = URL.parse(url);
  if (!address || address.origin !== origin) return null;
  if (BEFORE_AN_ACCOUNT.includes(address.pathname)) return null;
  return address.pathname + address.search + address.hash;
}

export function openingUrl(kept: string | undefined, origin: string): string {
  const page = kept === undefined ? null : decoded(kept);
  const address = page?.startsWith("/") ? URL.parse(page, origin) : null;
  return address && pageOf(address.href, origin) ? address.href : origin + MAP;
}

function decoded(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}
