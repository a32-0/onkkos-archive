export const SCROLL_COOKIE = "wf_scroll";

export function scrollValue(page: string, top: number): string {
  return `${Math.max(0, Math.round(top))}/${encodeURIComponent(page)}`;
}

export function scrollFrom(value: string | null, page: string): number | null {
  const found = value === null ? null : /^(\d{1,7})\/(.*)$/.exec(value);
  if (!found || found[2] !== encodeURIComponent(page)) return null;
  return Number(found[1]);
}
