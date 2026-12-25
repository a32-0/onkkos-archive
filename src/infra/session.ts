import "server-only";

import { cookies } from "next/headers";

import { isChoice, type Choice } from "@/domain/choice";
import { normalizeAccountId } from "@/domain/profile/account-id";
import { isYearMonth } from "@/domain/since";
import { ZOOM_COOKIE, zoomFrom, type ZoomLevel } from "@/domain/zoom";
import { isDemoSite } from "@/infra/edition";
import { isDemoAccountId } from "@/infra/profile/fixture-source";

const ACCOUNT_COOKIE = "wf_account";
const SINCE_COOKIE = "wf_since";
const PLACE_COOKIE = "wf_place";
const ONKKO_COOKIE = "wf_onkko";
const PERFORMANCE_COOKIE = "wf_performance";
const OLD_MOTION_COOKIE = "wf_motion";
const TOUR_COOKIE = "wf_tour";
const TOUR_SEEN = "seen";
const NEWS_COOKIE = "wf_news";
const TOAST_COOKIE = "wf_toast";
const CONNECTED = "connected";
const PAGE_COOKIE = "wf_page";
const SCROLL_COOKIE = "wf_scroll";
const BEFORE_AN_ACCOUNT = /^\/(connect(\/.*)?)?$/;
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
const SYSTEM_ID = /^[a-z0-9-]{1,40}$/;
const PLACE_NAME = /^[^/]{1,80}$/;

const KEPT = { httpOnly: true, sameSite: "lax", path: "/", maxAge: ONE_YEAR_SECONDS } as const;
const ONE_MINUTE = { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60 } as const;

const OWN = "http://localhost";

const secured = <T extends object>(options: T) =>
  isDemoSite() ? { ...options, secure: true } : options;

export interface LastPlace {
  system: string;
  place: string;
}

export async function readAccountId(): Promise<string | null> {
  const value = (await cookies()).get(ACCOUNT_COOKIE)?.value;
  const accountId = value ? normalizeAccountId(value) : null;
  if (accountId && isDemoSite() && !isDemoAccountId(accountId)) return null;
  return accountId;
}

export async function writeAccountId(accountId: string): Promise<void> {
  (await cookies()).set(ACCOUNT_COOKIE, accountId, secured(KEPT));
}

export async function writeConnected(): Promise<void> {
  (await cookies()).set(TOAST_COOKIE, CONNECTED, secured(ONE_MINUTE));
}

export async function readConnected(): Promise<boolean> {
  return (await cookies()).get(TOAST_COOKIE)?.value === CONNECTED;
}

export async function forgetAccount(): Promise<void> {
  const store = await cookies();
  store.delete(ACCOUNT_COOKIE);
  store.delete(SINCE_COOKIE);
  store.delete(ONKKO_COOKIE);
  store.delete(TOAST_COOKIE);
  store.delete(PAGE_COOKIE);
  store.delete(SCROLL_COOKIE);
}

async function readChoice(cookie: string): Promise<Choice | null> {
  const value = (await cookies()).get(cookie)?.value;
  return isChoice(value) ? value : null;
}

async function writeChoice(cookie: string, choice: Choice): Promise<void> {
  (await cookies()).set(cookie, choice, secured(KEPT));
}

export const readOnkko = () => readChoice(ONKKO_COOKIE);
export const writeOnkko = (choice: Choice) => writeChoice(ONKKO_COOKIE, choice);

export async function readPerformance(): Promise<Choice> {
  const chosen = await readChoice(PERFORMANCE_COOKIE);
  return chosen ?? ((await readChoice(OLD_MOTION_COOKIE)) === "off" ? "on" : "off");
}

export const writePerformance = (choice: Choice) => writeChoice(PERFORMANCE_COOKIE, choice);

export async function readZoom(): Promise<ZoomLevel> {
  return zoomFrom((await cookies()).get(ZOOM_COOKIE)?.value);
}

export async function readTourSeen(): Promise<boolean> {
  return (await cookies()).get(TOUR_COOKIE)?.value === TOUR_SEEN;
}

export async function writeTourSeen(): Promise<void> {
  (await cookies()).set(TOUR_COOKIE, TOUR_SEEN, secured(KEPT));
}

export async function forgetTour(): Promise<void> {
  (await cookies()).delete(TOUR_COOKIE);
}

export async function readNewsSeen(): Promise<string | null> {
  return (await cookies()).get(NEWS_COOKIE)?.value ?? null;
}

export async function writeNewsSeen(version: string): Promise<void> {
  (await cookies()).set(NEWS_COOKIE, version, secured(KEPT));
}

export async function readPage(): Promise<string | null> {
  const page = (await cookies()).get(PAGE_COOKIE)?.value ?? "";
  const address = page.startsWith("/") ? URL.parse(page, OWN) : null;
  if (!address || address.origin !== OWN || BEFORE_AN_ACCOUNT.test(address.pathname)) return null;
  return address.pathname + address.search;
}

export async function readSince(): Promise<string | null> {
  const value = (await cookies()).get(SINCE_COOKIE)?.value;
  return isYearMonth(value) ? value : null;
}

export async function writeSince(yearMonth: string): Promise<void> {
  if (!isYearMonth(yearMonth)) return;
  (await cookies()).set(SINCE_COOKIE, yearMonth, secured(KEPT));
}

function lastPlace(system: string | null, place: string | null): LastPlace | null {
  if (system === null || place === null) return null;
  return SYSTEM_ID.test(system) && PLACE_NAME.test(place) ? { system, place } : null;
}

export function lastPlaceIn(jar: {
  get: (name: string) => { value: string } | undefined;
}): LastPlace | null {
  const value = jar.get(PLACE_COOKIE)?.value;
  const slash = value?.indexOf("/") ?? -1;
  if (value === undefined || slash < 0) return null;
  return lastPlace(value.slice(0, slash), value.slice(slash + 1));
}

export async function readPlace(): Promise<LastPlace | null> {
  return lastPlaceIn(await cookies());
}

export function placeCookie(system: string | null, place: string | null) {
  const last = lastPlace(system, place);
  return last && { ...secured(KEPT), name: PLACE_COOKIE, value: `${last.system}/${last.place}` };
}
