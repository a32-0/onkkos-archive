import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { APP_NEWS } from "@/content/app-news";
import { DEMO_ACCOUNT_IDS } from "@/infra/profile/fixture-source";

interface Kept {
  value: string;
  options: Record<string, unknown>;
}

const jar = new Map<string, Kept>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)?.value } : undefined),
    set: (name: string, value: string, options: Record<string, unknown> = {}) =>
      jar.set(name, { value, options }),
    delete: (name: string) => jar.delete(name),
  }),
  headers: async () => new Headers(),
}));

class Redirected extends Error {
  constructor(readonly url: string) {
    super(url);
  }
}

vi.mock("next/cache", () => ({ refresh: () => {} }));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
  useRouter: () => ({ push: () => {}, back: () => {} }),
  useSearchParams: () => new URLSearchParams(),
}));

const ORDIS = DEMO_ACCOUNT_IDS.ordis;

beforeEach(() => jar.clear());

afterEach(() => {
  vi.doUnmock("@/infra/profile/read");
  vi.resetModules();
});

describe("the cookies (BR-46, spec 02, spec 04)", () => {
  it("keeps the account for a year, out of the page's scripts", async () => {
    const { readAccountId, writeAccountId } = await import("@/infra/session");
    await writeAccountId(ORDIS);
    expect(jar.get("wf_account")?.options).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    expect(await readAccountId()).toBe(ORDIS);
  });

  it("marks every cookie Secure on the demo site, served over HTTPS", async () => {
    vi.stubEnv("WF_EDITION", "demo");
    const { placeCookie, writeConnected, writeSince } = await import("@/infra/session");
    await writeSince("2026-10");
    await writeConnected();
    expect(jar.get("wf_since")?.options).toMatchObject({ secure: true });
    expect(jar.get("wf_toast")?.options).toMatchObject({ secure: true });
    expect(placeCookie("origin", "Earth")).toMatchObject({ secure: true });
    vi.unstubAllEnvs();
  });

  it("leaves Secure off in the app, which the desktop serves over plain localhost", async () => {
    vi.stubEnv("WF_EDITION", "app");
    const { writeSince } = await import("@/infra/session");
    await writeSince("2026-10");
    expect(jar.get("wf_since")?.options).not.toHaveProperty("secure");
    vi.unstubAllEnvs();
  });

  it("leaves a one-minute note the toast can clear after Connect (BR-70)", async () => {
    const { readConnected, writeConnected } = await import("@/infra/session");
    await writeConnected();
    expect(jar.get("wf_toast")?.options).toMatchObject({ httpOnly: false, maxAge: 60 });
    expect(await readConnected()).toBe(true);
  });

  it("forgets on the demo a remembered id that is no demo's", async () => {
    vi.stubEnv("WF_EDITION", "demo");
    const { readAccountId } = await import("@/infra/session");
    jar.set("wf_account", { value: "0f0f0f0f0f0f0f0f0f0f0f0f", options: {} });
    expect(await readAccountId()).toBeNull();
    jar.set("wf_account", { value: ORDIS, options: {} });
    expect(await readAccountId()).toBe(ORDIS);
    vi.unstubAllEnvs();
  });

  it("reads no account from a cookie that is not an id", async () => {
    const { readAccountId } = await import("@/infra/session");
    jar.set("wf_account", { value: "not-an-id", options: {} });
    expect(await readAccountId()).toBeNull();
  });

  it("keeps the month the player last played, and only a month", async () => {
    const { readSince, writeSince } = await import("@/infra/session");
    await writeSince("2025-13");
    expect(jar.has("wf_since")).toBe(false);
    await writeSince("2025-11");
    expect(await readSince()).toBe("2025-11");
    jar.set("wf_since", { value: "last spring", options: {} });
    expect(await readSince()).toBeNull();
  });

  it("forgets the account and the month together", async () => {
    const { forgetAccount, writeAccountId, writeSince } = await import("@/infra/session");
    await writeAccountId(ORDIS);
    await writeSince("2025-11");
    await forgetAccount();
    expect([...jar.keys()]).toEqual([]);
  });

  it("reads the last place as its system and its place", async () => {
    const { readPlace } = await import("@/infra/session");
    jar.set("wf_place", { value: "origin/Kuva Fortress", options: {} });
    expect(await readPlace()).toEqual({ system: "origin", place: "Kuva Fortress" });
    jar.set("wf_place", { value: "Kuva Fortress", options: {} });
    expect(await readPlace()).toBeNull();
    jar.set("wf_place", { value: "Origin System!/Earth", options: {} });
    expect(await readPlace()).toBeNull();
  });
});

describe("the one read a screen makes", () => {
  it("answers no account when the device has none", async () => {
    const { readScreen } = await import("@/infra/screen");
    expect(await readScreen()).toEqual({ state: "no-account" });
  });

  it("reads the profile and the domain's readings of it", async () => {
    const { readScreen } = await import("@/infra/screen");
    jar.set("wf_account", { value: ORDIS, options: {} });
    const read = await readScreen();
    expect(read.state).toBe("ok");
    if (read.state !== "ok") return;
    expect(read.screen.accountId).toBe(ORDIS);
    expect(read.screen.display.displayName).toBe(read.screen.profile.DisplayName);
    expect(read.screen.graph).toBeDefined();
    expect(read.screen.confirmedQuests).toBeInstanceOf(Map);
  });

  it("turns the wait into the time a retry can succeed", async () => {
    vi.doMock("@/infra/profile/read", () => ({
      readProfile: async () => ({ ok: false, reason: "limited", retryAfterSeconds: 600 }),
    }));
    const { readScreen } = await import("@/infra/screen");
    jar.set("wf_account", { value: ORDIS, options: {} });
    const before = Math.floor(Date.now() / 1000);
    const read = await readScreen();
    expect(read.state === "failed" ? read.reason : null).toBe("limited");
    const retryAt = read.state === "failed" ? (read.retryAt ?? 0) : 0;
    expect(retryAt - before).toBeGreaterThanOrEqual(600);
    expect(retryAt - before).toBeLessThanOrEqual(601);
  });
});

describe("a screen that cannot read lands on /connect (BR-38)", () => {
  async function landing(failure: object): Promise<string> {
    vi.doMock("@/infra/profile/read", () => ({ readProfile: async () => failure }));
    const { requireScreen } = await import("@/app/screen");
    jar.set("wf_account", { value: ORDIS, options: {} });
    try {
      await requireScreen();
    } catch (error) {
      if (error instanceof Redirected) return error.url;
      throw error;
    }
    throw new Error("no redirect");
  }

  it("carries the reason and the retry time", async () => {
    const url = await landing({ ok: false, reason: "circuit-open", retryAfterSeconds: 90 });
    const query = new URL(url, "http://localhost").searchParams;
    expect(url.startsWith("/connect?")).toBe(true);
    expect(query.get("reason")).toBe("circuit-open");
    expect(Number(query.get("retry")) - Date.now() / 1000).toBeGreaterThan(80);
  });

  it("carries no retry when none is known", async () => {
    expect(await landing({ ok: false, reason: "upstream" })).toBe("/connect?reason=upstream");
  });

  it("sends a device with no account to /connect", async () => {
    const { requireScreen } = await import("@/app/screen");
    await expect(requireScreen()).rejects.toMatchObject({ url: "/connect" });
  });

  it("hands the screen over when the read succeeds", async () => {
    const { requireScreen } = await import("@/app/screen");
    jar.set("wf_account", { value: ORDIS, options: {} });
    expect((await requireScreen()).accountId).toBe(ORDIS);
  });
});

describe("proxy.ts writes the last place visited (BR-46)", () => {
  const visit = async (query: string) => {
    const { proxy } = await import("@/proxy");
    return proxy(new NextRequest(`http://localhost/system${query}`));
  };

  it("writes the system and the place of the map's URL", async () => {
    const response = await visit("?system=origin&place=Kuva%20Fortress");
    const cookie = response.cookies.get("wf_place");
    expect(cookie?.value).toBe("origin/Kuva Fortress");
    expect(cookie).toMatchObject({ httpOnly: true, maxAge: 60 * 60 * 24 * 365 });
  });

  it("writes every place of every released system, accents and spaces kept", async () => {
    const { loadSystems } = await import("@/infra/place/load");
    for (const system of loadSystems().systems.filter((one) => one.released)) {
      for (const place of system.places) {
        const query = new URLSearchParams({ system: system.id, place }).toString();
        expect((await visit(`?${query}`)).cookies.get("wf_place")?.value).toBe(
          `${system.id}/${place}`,
        );
      }
    }
  });

  it("opens the map at the last place without passing through an empty screen", async () => {
    const { proxy } = await import("@/proxy");
    const open = (query: string, place: string) =>
      proxy(
        new NextRequest(`http://localhost/system${query}`, {
          headers: { cookie: `wf_place=${encodeURIComponent(place)}` },
        }),
      ).headers.get("location");
    expect(open("", "origin/Kuva Fortress")).toBe(
      "http://localhost/system?system=origin&place=Kuva+Fortress",
    );
    expect(open("?system=origin&place=Earth", "origin/Mars")).toBeNull();
    expect(open("", "Origin System")).toBeNull();
  });

  it("runs on the map and never on a prefetch of it", async () => {
    const { config } = await import("@/proxy");
    const runs = (url: string, headers: Record<string, string> = {}) =>
      unstable_doesMiddlewareMatch({ config, url, headers });
    expect(runs("/system?system=origin&place=Earth")).toBe(true);
    expect(runs("/system", { rsc: "1", "next-router-prefetch": "1" })).toBe(false);
    expect(runs("/system", { purpose: "prefetch" })).toBe(false);
    expect(runs("/item?name=Ember")).toBe(false);
  });

  it("writes nothing without both parts, or with a malformed system", async () => {
    for (const query of [
      "",
      "?system=origin",
      "?place=Earth",
      "?system=Origin%20System&place=Earth",
    ]) {
      expect((await visit(query)).cookies.get("wf_place")).toBeUndefined();
    }
  });
});

describe("Disconnect (spec 04)", () => {
  it("forgets the account and the month, and lands on /connect", async () => {
    const { writeAccountId, writeSince } = await import("@/infra/session");
    await writeAccountId(ORDIS);
    await writeSince("2025-11");
    jar.set("wf_place", { value: "origin/Earth", options: {} });
    const { disconnect } = await import("@/app/actions");
    await expect(disconnect()).rejects.toMatchObject({ url: "/connect" });
    expect([...jar.keys()]).toEqual(["wf_place"]);
  });
});

describe("the first tour (T-45)", () => {
  async function resume(): Promise<string> {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: CatchUpPage } = await import("@/app/catch-up/page");
    return renderToStaticMarkup(await CatchUpPage({ searchParams: Promise.resolve({}) }));
  }

  it("shows once, until it ends, and again after Tutorial's Reset", async () => {
    jar.set("wf_account", { value: ORDIS, options: {} });
    expect(await resume()).toContain("1 of 4");
    const { endTour, resetTour } = await import("@/app/actions");
    await endTour();
    expect(jar.get("wf_tour")?.value).toBe("seen");
    expect(await resume()).not.toContain("1 of 4");
    await expect(resetTour()).rejects.toMatchObject({ url: "/system" });
    expect(jar.get("wf_tour")).toBeUndefined();
    expect(await resume()).toContain("1 of 4");
  });

  it("is not shown on a step of Where to start, where the tab bar is not", async () => {
    jar.set("wf_account", { value: ORDIS, options: {} });
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: CatchUpPage } = await import("@/app/catch-up/page");
    const html = renderToStaticMarkup(
      await CatchUpPage({ searchParams: Promise.resolve({ step: "resume" }) }),
    );
    expect(html).not.toContain("1 of 4");
  });

  it("outlives Disconnect, since it belongs to the device", async () => {
    await (await import("@/infra/session")).writeAccountId(ORDIS);
    const { disconnect, endTour } = await import("@/app/actions");
    await endTour();
    await expect(disconnect()).rejects.toMatchObject({ url: "/connect" });
    expect(jar.get("wf_tour")?.value).toBe("seen");
  });
});

describe("the player the shell shows", () => {
  it("carries the name, the rank and the read times", async () => {
    const { playerOf, requireScreen } = await import("@/app/screen");
    jar.set("wf_account", { value: ORDIS, options: {} });
    const screen = await requireScreen();
    const player = playerOf(screen);
    expect(player.name).toBe(screen.display.displayName);
    expect(player.masteryRank).toBe(screen.display.masteryRank);
    expect(player.nextReadAt - screen.fetchedAt).toBe(12 * 60 * 60 * 1000);
    expect(player.fresh).toBe(!screen.cached);
  });

  it("says which read the toast confirms, and none for a demo or an older read (BR-70)", async () => {
    const kind = async (result: object, connected = false) => {
      vi.resetModules();
      vi.doMock("@/infra/profile/read", () => ({ readProfile: async () => result }));
      jar.set("wf_account", { value: ORDIS, options: {} });
      if (connected) jar.set("wf_toast", { value: "connected", options: {} });
      else jar.delete("wf_toast");
      const { playerOf, requireScreen } = await import("@/app/screen");
      return playerOf(await requireScreen()).toast?.kind ?? null;
    };
    const read = { ok: true, profile: {}, fetchedAt: Date.now() };
    const old = { ...read, fetchedAt: Date.now() - 2 * 60_000 };
    expect(await kind({ ...read, cached: false })).toBe("updated");
    expect(await kind({ ...read, cached: true })).toBe("updated");
    expect(await kind({ ...old, cached: true })).toBeNull();
    expect(await kind({ ...old, cached: true, failedAt: Date.now() })).toBeNull();
    expect(await kind({ ...read, cached: false, fixture: true })).toBeNull();
    expect(await kind({ ...old, cached: true }, true)).toBe("connected");
  });

  it("carries a failed read's time, and the next try twelve hours after it (BR-69)", async () => {
    const failedAt = Date.UTC(2026, 9, 31, 12);
    vi.doMock("@/infra/profile/read", () => ({
      readProfile: async () => ({ ok: true, profile: {}, cached: true, fetchedAt: 0, failedAt }),
    }));
    jar.set("wf_account", { value: ORDIS, options: {} });
    const { playerOf, requireScreen } = await import("@/app/screen");
    const player = playerOf(await requireScreen());
    expect(player.failedAt).toBe(failedAt);
    expect(player.nextReadAt).toBe(failedAt + 12 * 60 * 60 * 1000);
  });

  it("wears each demo's glyph", async () => {
    const { playerOf, requireScreen } = await import("@/app/screen");
    jar.set("wf_account", { value: ORDIS, options: {} });
    expect(playerOf(await requireScreen()).avatar).toMatch(/ConqueraOrdisGlyph.png$/);
    jar.set("wf_account", { value: DEMO_ACCOUNT_IDS.cy, options: {} });
    expect(playerOf(await requireScreen()).avatar).toMatch(/CyGlyph.png$/);
  });

  it("counts whole minutes since the read, never a negative one", async () => {
    const { playerOf, requireScreen } = await import("@/app/screen");
    jar.set("wf_account", { value: ORDIS, options: {} });
    const screen = await requireScreen();
    expect(playerOf(screen, screen.fetchedAt + 12.5 * 60_000).minutesSinceRead).toBe(12);
    expect(playerOf(screen, screen.fetchedAt - 60_000).minutesSinceRead).toBe(0);
  });

  it("falls back to the account id and rank 0 when the profile lacks them", async () => {
    const { playerOf, requireScreen } = await import("@/app/screen");
    jar.set("wf_account", { value: ORDIS, options: {} });
    const screen = await requireScreen();
    const player = playerOf({ ...screen, display: {} });
    expect(player.name).toBe(ORDIS);
    expect(player.masteryRank).toBe(0);
  });
});

describe("Connect and the demos (spec 02, BR-03)", () => {
  const form = (entries: Record<string, string>) => {
    const data = new FormData();
    for (const [name, value] of Object.entries(entries)) data.set(name, value);
    return data;
  };
  const REST = { value: "", reason: null, retryAt: null };

  async function landing(run: () => Promise<unknown>): Promise<string> {
    try {
      await run();
    } catch (error) {
      if (error instanceof Redirected) return error.url;
      throw error;
    }
    throw new Error("no redirect");
  }

  it("refuses a malformed id without reading anything", async () => {
    const read = vi.fn();
    vi.doMock("@/infra/profile/read", () => ({ readProfile: read }));
    const { connect } = await import("@/app/actions");
    expect(await connect(REST, form({ accountId: " not an id " }))).toEqual({
      value: " not an id ",
      reason: "invalid-id",
      retryAt: null,
    });
    expect(read).not.toHaveBeenCalled();
    expect(jar.has("wf_account")).toBe(false);
  });

  it("keeps what was typed and the retry time when a read fails", async () => {
    vi.doMock("@/infra/profile/read", () => ({
      readProfile: async () => ({ ok: false, reason: "limited", retryAfterSeconds: 600 }),
    }));
    const { connect } = await import("@/app/actions");
    const typed = "ABCDEFABCDEFABCDEFABCDEF";
    const state = await connect(REST, form({ accountId: typed }));
    expect(state.value).toBe(typed);
    expect(state.reason).toBe("limited");
    expect((state.retryAt ?? 0) - Date.now() / 1000).toBeGreaterThan(590);
    expect(jar.has("wf_account")).toBe(false);
  });

  it("saves the id, trimmed, and sends a player past Venus to /features", async () => {
    const { connect } = await import("@/app/actions");
    const url = await landing(() => connect(REST, form({ accountId: ` ${DEMO_ACCOUNT_IDS.cy} ` })));
    expect(url).toBe("/features");
    expect(jar.get("wf_account")?.value).toBe(DEMO_ACCOUNT_IDS.cy);
  });

  it("sends a new player to /goals", async () => {
    vi.doMock("@/infra/profile/read", () => ({
      readProfile: async () => ({
        ok: true,
        profile: { Missions: [] },
        cached: false,
        fetchedAt: 0,
      }),
    }));
    const { connect } = await import("@/app/actions");
    expect(await landing(() => connect(REST, form({ accountId: ORDIS })))).toBe("/goals");
    expect(jar.get("wf_account")?.value).toBe(ORDIS);
  });

  it("opens both demos on /features, as their reads would, with no request", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    const { demo } = await import("@/app/actions");
    expect(await landing(() => demo(form({ profile: "ordis" })))).toBe("/features");
    expect(jar.get("wf_account")?.value).toBe(ORDIS);
    expect(await landing(() => demo(form({ profile: "cy" })))).toBe("/features");
    expect(jar.get("wf_account")?.value).toBe(DEMO_ACCOUNT_IDS.cy);
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockRestore();
  });

  it("counts a profile whose missions cannot be read as past Venus", async () => {
    const { entranceAfter } = await import("@/app/screen");
    expect(entranceAfter({})).toBe("/features");
    expect(entranceAfter({ Missions: [{ Tag: "EarthToVenusJunction" }] })).toBe("/features");
    expect(entranceAfter({ Missions: [] })).toBe("/goals");
  });
});

describe("Where to start (spec 03, BR-03, BR-40)", () => {
  async function page(): Promise<string> {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: FeaturesPage } = await import("@/app/features/page");
    return renderToStaticMarkup(await FeaturesPage());
  }

  async function landing(): Promise<string> {
    try {
      await page();
    } catch (error) {
      if (error instanceof Redirected) return error.url;
      throw error;
    }
    throw new Error("no redirect");
  }

  it("sends a visitor with no account to /connect", async () => {
    expect(await landing()).toBe("/connect");
  });

  it("sends a failed read back to /connect with its band (BR-38)", async () => {
    vi.doMock("@/infra/profile/read", () => ({
      readProfile: async () => ({ ok: false, reason: "not-found" }),
    }));
    jar.set("wf_account", { value: ORDIS, options: {} });
    expect(await landing()).toBe("/connect?reason=not-found");
  });

  it("sends a new player who opens /features by its address to /goals", async () => {
    vi.doMock("@/infra/profile/read", () => ({
      readProfile: async () => ({
        ok: true,
        profile: { Missions: [] },
        cached: false,
        fetchedAt: 0,
      }),
    }));
    jar.set("wf_account", { value: ORDIS, options: {} });
    expect(await landing()).toBe("/goals");
  });

  it("greets Ordis by name and opens Skip on the frontier, Back on the id form", async () => {
    jar.set("wf_account", { value: ORDIS, options: {} });
    const html = await page();
    expect(html).toMatch(/association, <span[^>]*>Ordis<\/span>\./);
    expect(html).toContain('href="/catch-up?step=resume"');
    expect(html).toContain('href="/goals"');
    expect(html).toMatch(
      /<a [^>]*href="\/system\?system=origin&amp;place=[A-Z][a-z]+"[^>]*>Skip<\/a>/,
    );
    expect(html).toMatch(/<a [^>]*href="\/connect"[^>]*>Back<\/a>/);
    expect(html).not.toMatch(/<nav|aria-haspopup/);
  });

  it("ends the line at association when the profile has no name", async () => {
    vi.doMock("@/infra/profile/read", () => ({
      readProfile: async () => ({ ok: true, profile: {}, cached: false, fetchedAt: 0 }),
    }));
    jar.set("wf_account", { value: ORDIS, options: {} });
    expect(await page()).toContain("We have, and shall have a long association.</p>");
  });
});

describe("Catch up and What's new (spec 05, spec 06, BR-41)", () => {
  const CY = DEMO_ACCOUNT_IDS.cy;

  async function page(step?: string): Promise<string> {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: CatchUpPage } = await import("@/app/catch-up/page");
    const query = step ? { step } : {};
    return renderToStaticMarkup(await CatchUpPage({ searchParams: Promise.resolve(query) }));
  }

  const choose = (entries: Record<string, string>) => {
    const data = new FormData();
    for (const [name, value] of Object.entries(entries)) data.set(name, value);
    return data;
  };

  async function landing(run: () => Promise<unknown>): Promise<string> {
    try {
      await run();
    } catch (error) {
      if (error instanceof Redirected) return error.url;
      throw error;
    }
    throw new Error("no redirect");
  }

  it("from the tab: the tab bar, five cards newest first, Show more and no Skip (BR-40)", async () => {
    jar.set("wf_account", { value: CY, options: {} });
    const html = await page();
    expect(html).toContain("Pick an update.");
    expect(html).toContain("Once, long ago, I would look backwards");
    expect(html).toMatch(/<nav[^>]*>/);
    expect(html.match(/<button [^>]*name="since"/g)).toHaveLength(5);
    expect(html.match(/>Newest</g)).toHaveLength(1);
    expect(html).toMatch(/Update [\d.]+ · [A-Z][a-z]{2} \d{4}/);
    expect(html).toContain(">Show more<");
    expect(html).not.toMatch(/<a [^>]*>Skip<\/a>/);
    expect(html).not.toContain('name="step"');
  });

  it("from Where to start: Skip to Start here, no Go back and no tab bar", async () => {
    jar.set("wf_account", { value: CY, options: {} });
    const html = await page("resume");
    expect(html).not.toMatch(/<nav/);
    expect(html).toMatch(/<a [^>]*href="\/system\?system=[^"]+"[^>]*>Skip<\/a>/);
    expect(html).not.toContain("Go back");
    expect(html).toContain('<input type="hidden" name="step" value="resume"/>');
  });

  it("from Where to start, shows Catch up even when a month is already chosen", async () => {
    jar.set("wf_account", { value: CY, options: {} });
    jar.set("wf_since", { value: "2026-03", options: {} });
    expect(await page("resume")).toContain("Pick an update.");
  });

  describe("What's new", () => {
    beforeEach(() => {
      vi.stubGlobal("fetch", async () => Response.json({}));
      jar.set("wf_account", { value: CY, options: {} });
    });
    afterEach(() => vi.unstubAllGlobals());

    it("from the tab: the title, the lead, the card, the categories, the tab bar and no Skip (BR-40)", async () => {
      jar.set("wf_since", { value: "2026-03", options: {} });
      const html = await page();
      expect(html).toContain("What came out from your update on.");
      expect(html).toContain("Counting from");
      expect(html).toContain("The Shadowgrapher");
      expect(html).toMatch(/Update 42 · Mar 2026/);
      expect(html).toContain('href="/catch-up/updates?from=resume"');
      expect(html).toContain(">Arsenal<");
      expect(html).toMatch(/href="\/catch-up\/warframes"/);
      expect(html).toMatch(/\d+ New/);
      expect(html).not.toContain("aria-expanded");
      expect(html).toContain("We are prepared to provide.");
      expect(html).not.toMatch(/<a [^>]*>Skip<\/a>/);
      expect(html).toMatch(/<nav[^>]*>/);
      expect(html).not.toMatch(/Nightwave|Running now|Pick up/);
    });

    it("from Where to start: the same What's new with no tab bar", async () => {
      jar.set("wf_since", { value: "2026-03", options: {} });
      const html = await page("summary");
      expect(html).toContain("What came out from your update on.");
      expect(html).not.toMatch(/<nav/);
      expect(html).toMatch(/<a [^>]*href="\/system\?system=[^"]+"[^>]*>Skip<\/a>/);
      expect(html).toMatch(/href="\/catch-up\/warframes\?step=summary"/);
    });

    async function category(name: string, step?: string): Promise<string> {
      const { renderToStaticMarkup } = await import("react-dom/server");
      const { default: CategoryPage } = await import("@/app/catch-up/[category]/page");
      const query = step ? { step } : {};
      return renderToStaticMarkup(
        await CategoryPage({
          params: Promise.resolve({ category: name }),
          searchParams: Promise.resolve(query),
        }),
      );
    }

    it("opens a category under the top bar, its things as rows, with no tab bar", async () => {
      jar.set("wf_since", { value: "2026-03", options: {} });
      const html = await category("warframes");
      expect(html).toContain("Warframes");
      expect(html).toContain('aria-label="Back"');
      expect(html).toContain("What came out from your update on. Pick one to see how to get it.");
      expect(html).toMatch(/href="\/item\?name=[^"]+&amp;from=resume"/);
      expect(html).not.toMatch(/<nav/);
    });

    it("sends a category with nothing new back to the Summary", async () => {
      jar.set("wf_since", { value: "2027-01", options: {} });
      await expect(category("warframes", "summary")).rejects.toThrow("/catch-up?step=summary");
    });

    it("lists the other updates on their own page, choosing one keeps the entrance", async () => {
      jar.set("wf_since", { value: "2026-06", options: {} });
      const { renderToStaticMarkup } = await import("react-dom/server");
      const { default: UpdatesPage } = await import("@/app/catch-up/updates/page");
      const html = renderToStaticMarkup(
        await UpdatesPage({ searchParams: Promise.resolve({ from: "resume", step: "summary" }) }),
      );
      expect(html).toContain("Updates");
      expect(html).toContain('name="step" value="resume"');
      expect(html).toMatch(
        /aria-current="true"[^>]*>[\s\S]*?>Selected<[\s\S]*?>Jade Shadows: Constellations</,
      );
      expect(html.match(/>Selected</g)).toHaveLength(1);
      expect(html).not.toMatch(/<nav/);
    });

    it("keeps apart two updates of the same month", async () => {
      const { requireScreen } = await import("@/app/screen");
      const { everyUpdate } = await import("@/app/catch-up/summary");
      const updates = everyUpdate(await requireScreen(), "2026-03");
      const months = updates.map((one) => one.value);
      const versions = updates.map((one) => one.version);
      expect(new Set(months).size).toBeLessThan(months.length);
      expect(new Set(versions).size).toBe(versions.length);
      expect(updates.filter((one) => one.newest).map((one) => one.version)).toEqual([
        updates[0]?.version,
      ]);
      expect(updates.filter((one) => one.selected)).toHaveLength(1);
    });

    it("marks the update picked, and names it on the card (BR-11, BR-75)", async () => {
      const { requireScreen } = await import("@/app/screen");
      const { everyUpdate, summaryOf } = await import("@/app/catch-up/summary");
      const screen = await requireScreen();
      expect((await summaryOf(screen, "2026-09")).card).toMatchObject({
        eyebrow: "Counting from",
        name: "Iceblade of Narin",
      });
      const selected = everyUpdate(screen, "2026-09").filter((one) => one.selected);
      expect(selected.map((one) => one.name)).toEqual(["Iceblade of Narin"]);
    });

    it("names the update a folded month belongs to", async () => {
      jar.set("wf_since", { value: "2024-02", options: {} });
      expect(await page()).toContain("Whispers in the Walls");
    });

    it("shows what the newest update brought when it is the one picked (BR-35)", async () => {
      jar.set("wf_since", { value: "2026-12", options: {} });
      const html = await page();
      expect(html).toContain("Counting from");
      expect(html).toContain(">Tau<");
      expect(html).toMatch(/\d+ New/);
      expect(html).not.toContain("Nothing new since");
    });

    it("shows the empty state when the catalog dates nothing from then on", async () => {
      jar.set("wf_since", { value: "2027-01", options: {} });
      const html = await page();
      expect(html).toContain("Nothing new since Jan 2027");
      expect(html).toContain("The arsenal and the collection have nothing from then on yet.");
      expect(html).not.toContain(">Arsenal<");
      expect(html).not.toContain("This is what shipped since you left off.");
      expect(html).not.toMatch(/<a [^>]*>Skip<\/a>/);
    });
  });

  it("keeps the month of a card or of Date, and opens the Summary", async () => {
    const { resume } = await import("@/app/actions");
    expect(await landing(() => resume(choose({ since: "2025-06" })))).toBe("/catch-up");
    expect(jar.get("wf_since")?.value).toBe("2025-06");
    expect(await landing(() => resume(choose({ since: "2024-02", step: "resume" })))).toBe(
      "/catch-up?step=summary",
    );
    expect(jar.get("wf_since")?.value).toBe("2024-02");
  });

  it("keeps nothing from a month it cannot read, and stays on Catch up", async () => {
    const { resume } = await import("@/app/actions");
    expect(await landing(() => resume(choose({ since: "2024-02-29", step: "resume" })))).toBe(
      "/catch-up?step=resume",
    );
    expect(jar.has("wf_since")).toBe(false);
  });
});

describe("Onkko's phrases (BR-64)", () => {
  const CY = DEMO_ACCOUNT_IDS.cy;

  async function resume(): Promise<string> {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: CatchUpPage } = await import("@/app/catch-up/page");
    return renderToStaticMarkup(await CatchUpPage({ searchParams: Promise.resolve({}) }));
  }

  it("speaks to a player who has been to Cetus", async () => {
    jar.set("wf_account", { value: CY, options: {} });
    expect(await resume()).toContain("Once, long ago, I would look backwards");
  });

  it("stays silent once turned off, speaks again once turned on, and ignores anything else", async () => {
    jar.set("wf_account", { value: CY, options: {} });
    const { setOnkko } = await import("@/app/actions");
    const choose = (value: string) => {
      const form = new FormData();
      form.set("onkko", value);
      return setOnkko(form);
    };
    await choose("off");
    expect(jar.get("wf_onkko")?.value).toBe("off");
    expect(await resume()).not.toContain("Once, long ago");
    await choose("on");
    expect(await resume()).toContain("Once, long ago");
    await choose("loud");
    expect(jar.get("wf_onkko")?.value).toBe("on");
  });

  it("keeps silent for a player who has not reached Cetus, whatever the cookie says", async () => {
    vi.doMock("@/infra/profile/read", () => ({
      readProfile: async () => ({
        ok: true,
        profile: { Missions: [{ Tag: "SolNode27", Completes: 1 }] },
        cached: false,
        fetchedAt: 0,
      }),
    }));
    jar.set("wf_account", { value: CY, options: {} });
    jar.set("wf_onkko", { value: "on", options: {} });
    expect(await resume()).not.toContain("Once, long ago");
  });
});

describe("the map (spec 07, BR-46)", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", async () => Response.json({}));
    jar.set("wf_account", { value: ORDIS, options: {} });
  });
  afterEach(() => vi.unstubAllGlobals());

  async function page(query: Record<string, string>): Promise<string> {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: SystemPage } = await import("@/app/system/page");
    return renderToStaticMarkup(await SystemPage({ searchParams: Promise.resolve(query) }));
  }

  async function landing(query: Record<string, string>): Promise<string> {
    try {
      await page(query);
    } catch (error) {
      if (error instanceof Redirected) return error.url;
      throw error;
    }
    throw new Error("no redirect");
  }

  it("opens Start here the first time, the same place Skip opens", async () => {
    const { requireScreen, startHereOf } = await import("@/app/screen");
    const skip = startHereOf(await requireScreen());
    expect(await landing({})).toBe(skip);
  });

  it("tags a category Mastered when every item in it is, and only then", async () => {
    jar.set("wf_account", { value: DEMO_ACCOUNT_IDS.cy, options: {} });
    const html = await page({ system: "origin", place: "Earth" });
    const rows = html.split("<li").filter((row) => /href="\/system\/[a-z]+\?/.test(row));
    const tagged = rows.filter((row) => row.includes(">Mastered<"));
    expect(tagged.length).toBeGreaterThan(0);
    expect(tagged.length).toBeLessThan(rows.length);
    for (const row of tagged) {
      const key = /href="\/system\/([a-z]+)\?/.exec(row)?.[1] ?? "";
      const { renderToStaticMarkup } = await import("react-dom/server");
      const { default: CategoryPage } = await import("@/app/system/[category]/page");
      const category = renderToStaticMarkup(
        await CategoryPage({
          params: Promise.resolve({ category: key }),
          searchParams: Promise.resolve({ system: "origin", place: "Earth" }),
        }),
      );
      expect(category, key).not.toMatch(/href="\/item\?/);
    }
  });

  it("reopens the last place viewed", async () => {
    jar.set("wf_place", { value: "origin/Mars", options: {} });
    expect(await landing({})).toBe("/system?system=origin&place=Mars");
  });

  it("never opens a place of another system, or a place it does not know", async () => {
    const { requireScreen, startHereOf } = await import("@/app/screen");
    const skip = startHereOf(await requireScreen());
    expect(await landing({ system: "tau", place: "Earth" })).toBe(skip);
    expect(await landing({ system: "duviri", place: "Earth" })).toBe(skip);
    expect(await landing({ system: "origin", place: "Atlantis" })).toBe(skip);
  });

  it("draws the card, Change location, the place, the categories and the Star Chart tab", async () => {
    jar.set("wf_since", { value: "2025-08", options: {} });
    const html = await page({ system: "origin", place: "Earth" });
    expect(html).toContain("Counting from");
    expect(html).toContain('href="/catch-up/updates?from=navigation"');
    expect(html).toContain(">Earth<");
    expect(html).toContain('href="/system/places?system=origin&amp;place=Earth"');
    expect(html).toContain('role="progressbar"');
    expect(html).not.toContain(">Nodes<");
    expect(html).toContain(">Arsenal<");
    expect(html).toContain('href="/system/warframes?system=origin&amp;place=Earth"');
    expect(html).toMatch(
      /<a [^>]*aria-current="page"[^>]*href="\/system"|href="\/system"[^>]*aria-current="page"/,
    );
  });

  it("counts from the newest update until one is picked, and keeps nothing (BR-11)", async () => {
    const html = await page({ system: "origin", place: "Earth" });
    expect(html).toContain("Counting from");
    expect(html).toContain("Update 45 · Dec 2026");
    expect(jar.has("wf_since")).toBe(false);
  });

  async function category(name: string, query: Record<string, string>): Promise<string> {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: CategoryPage } = await import("@/app/system/[category]/page");
    return renderToStaticMarkup(
      await CategoryPage({
        params: Promise.resolve({ category: name }),
        searchParams: Promise.resolve(query),
      }),
    );
  }

  it("opens a category on To get, under the top bar, with the place and View", async () => {
    jar.set("wf_since", { value: "2025-08", options: {} });
    const html = await category("warframes", { system: "origin", place: "Earth" });
    expect(html).toContain('aria-label="Back"');
    expect(html).toContain("Origin &gt; Earth");
    expect(html).toMatch(/>View<[\s\S]*>To get<[\s\S]*>Mastered<[\s\S]*>New</);
    expect(html).toMatch(/aria-pressed="true"[^>]*>To get</);
  });

  it("offers New on a category before any update is picked", async () => {
    const html = await category("warframes", { system: "origin", place: "Earth" });
    expect(html).toMatch(/>To get<[\s\S]*>Mastered<[\s\S]*>New</);
  });

  it("reopens a category on the view its link keeps", async () => {
    const mastered = await category("warframes", {
      system: "origin",
      place: "Earth",
      view: "mastered",
    });
    expect(mastered).toMatch(/aria-pressed="true"[^>]*>Mastered</);
    const fresh = await category("warframes", { system: "origin", place: "Earth", view: "new" });
    expect(fresh).toMatch(/aria-pressed="true"[^>]*>New</);
  });

  it("gives a Collection category no View, since it gives no mastery", async () => {
    jar.set("wf_since", { value: "2025-08", options: {} });
    const html = await category("resources", { system: "origin", place: "Earth" });
    expect(html).toContain('aria-label="Back"');
    expect(html).not.toMatch(/>View<|>To get</);
  });

  it("puts one tag at most on a place, and keeps Tau for who reaches it", async () => {
    jar.set("wf_since", { value: "2025-08", options: {} });
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: PlacesPage } = await import("@/app/system/places/page");
    const { default: SystemsPage } = await import("@/app/system/systems/page");
    const query = { system: "origin", place: "Earth" };
    const places = renderToStaticMarkup(await PlacesPage({ searchParams: Promise.resolve(query) }));
    const rows = places.split("<li").filter((row) => row.includes('href="/system?'));
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const tags = ["Mastered<", "Start here<", "New items<"].filter((tag) =>
        row.includes(">" + tag),
      );
      expect(tags.length).toBeLessThanOrEqual(1);
    }
    const systems = renderToStaticMarkup(
      await SystemsPage({ searchParams: Promise.resolve(query) }),
    );
    expect(systems).not.toContain(">Tau<");
    expect(systems).not.toContain("Soon™");
    const { loadSystems } = await import("@/infra/place/load");
    const origin = loadSystems().systems.find((one) => one.id === "origin");
    const counts = [...systems.matchAll(/(\d+)\/(\d+)</g)].map((match) => Number(match[2]));
    expect(counts.length).toBeGreaterThan(0);
    expect(Math.max(...counts)).toBeLessThanOrEqual(origin?.places.length ?? 0);
  });

  it("lists the places and the systems on their own pages", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: PlacesPage } = await import("@/app/system/places/page");
    const { default: SystemsPage } = await import("@/app/system/systems/page");
    const query = { system: "origin", place: "Earth" };
    const places = renderToStaticMarkup(await PlacesPage({ searchParams: Promise.resolve(query) }));
    expect(places).toContain("Locations");
    expect(places).toContain(
      'href="/system/systems?system=origin&amp;place=Earth&amp;list=origin"',
    );
    expect(places).toContain('href="/system?system=origin&amp;place=Mars"');
    const systems = renderToStaticMarkup(
      await SystemsPage({ searchParams: Promise.resolve(query) }),
    );
    expect(systems).toContain("Choose a system");
    expect(systems).toContain(
      'href="/system/places?system=origin&amp;place=Earth&amp;list=origin"',
    );
  });

  it("keeps the month chosen in Updates and returns to the map", async () => {
    const { remeasure } = await import("@/app/actions");
    const form = new FormData();
    form.set("since", "2025-06");
    await expect(remeasure(form)).rejects.toThrow("/system");
    expect(jar.get("wf_since")?.value).toBe("2025-06");
    form.set("since", "June");
    await expect(remeasure(form)).rejects.toThrow("/system");
    expect(jar.get("wf_since")?.value).toBe("2025-06");
  });
});

describe("the goals (spec 08, BR-54, BR-62)", () => {
  beforeEach(() => vi.stubGlobal("fetch", async () => Response.json({})));
  afterEach(() => vi.unstubAllGlobals());

  async function page(account: string): Promise<string> {
    jar.set("wf_account", { value: account, options: {} });
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: GoalsPage } = await import("@/app/goals/page");
    return renderToStaticMarkup(await GoalsPage());
  }

  async function search(account: string, term: string) {
    jar.set("wf_account", { value: account, options: {} });
    const { GET } = await import("@/app/api/search/route");
    const response = await GET(new NextRequest(`http://localhost/api/search?q=${term}`));
    const body = (await response.json()) as {
      results: { name: string; catalogue: string; href: string }[];
    };
    return { response, results: body.results };
  }

  it("offers Ordis only the next planet, the walls after it waiting (BR-86)", async () => {
    const html = await page(ORDIS);
    expect(html).toContain("Clear the Mars Junction, on Earth, to open the next planet.");
    for (const wall of [
      "Build a Necramech",
      "Build the Helminth",
      "Play the Hex Quest",
      "Play The New War",
      "Unlock The Steel Path",
    ]) {
      expect(html).not.toContain(wall);
    }
    expect(html).not.toMatch(/<a [^>]*>Skip<\/a>/);
  });

  it("offers no Necramech to a player who has not reached Deimos", async () => {
    const { fixture, NEW_PLAYER } = await import("./helpers");
    const profile = fixture(NEW_PLAYER);
    vi.doMock("@/infra/profile/read", () => ({
      readProfile: async () => ({ ok: true, profile, cached: true, fetchedAt: Date.now() }),
    }));
    const html = await page(ORDIS);
    expect(html).toContain("Unlock the next planet");
    expect(html).not.toContain("Build a Necramech");
  });

  it("links Cy to the milestones reached, and lists them in the ladder's order (BR-86)", async () => {
    const html = await page(DEMO_ACCOUNT_IDS.cy);
    expect(html).toContain("Milestones reached");
    expect(html).toContain("/goals/milestones");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: MilestonesPage } = await import("@/app/goals/milestones/page");
    const list = renderToStaticMarkup(await MilestonesPage());
    expect(list).toContain("Every junction cleared.");
    const order = ["Unlock the next planet", "Play The New War", "Play the Hex Quest"];
    const at = order.map((title) => list.indexOf(title));
    expect(at.every((index) => index >= 0)).toBe(true);
    expect([...at].sort((x, y) => x - y)).toEqual(at);
  });

  it("offers Ordis no link to milestones while none is reached", async () => {
    expect(await page(ORDIS)).not.toContain("Milestones reached");
  });

  it("hides from Cy what the profile proves done", async () => {
    const html = await page(DEMO_ACCOUNT_IDS.cy);
    expect(html).not.toContain("Unlock the next planet");
    expect(html).not.toContain("Play the Hex Quest");
    expect(html).not.toContain("Build a Necramech");
    expect(html).not.toContain("Nothing left to suggest");
    expect(html).toContain("Reach Mastery Rank 28");
  });

  it("puts the closest name first, says its gap, and keeps it private", async () => {
    const { response, results } = await search(ORDIS, "jup");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(results[0]).toMatchObject({
      name: "Jupiter",
      catalogue: "Place · Clear the Mars Junction, on Earth",
    });
  });

  it("finds Ash first for a player not yet on Venus", async () => {
    const { results } = await search(ORDIS, "ash");
    expect(results[0]?.name).toBe("Ash");
  });

  it("opens an item beyond Ordis's rank on Step by step", async () => {
    const { results } = await search(ORDIS, "rubico");
    const rubico = results.find((row) => row.name === "Rubico");
    expect(rubico?.catalogue).toMatch(/· Needs Mastery Rank \d+, you are 2$/);
    expect(rubico?.href).toBe("/item?name=Rubico&from=goal&view=steps");
  });

  it("answers no account with an empty list", async () => {
    const { GET } = await import("@/app/api/search/route");
    const response = await GET(new NextRequest("http://localhost/api/search?q=ember"));
    expect(response.status).toBe(401);
  });
});

describe("the advanced search (spec 12, BR-68)", () => {
  beforeEach(() => vi.stubGlobal("fetch", async () => Response.json({})));
  afterEach(() => vi.unstubAllGlobals());

  async function page(query: Record<string, string>): Promise<string> {
    jar.set("wf_account", { value: ORDIS, options: {} });
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: SearchPage } = await import("@/app/search/page");
    return renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve(query) }));
  }

  const names = (html: string) =>
    [
      ...html.matchAll(
        /<li><a [^>]*>.*?<span[^>]*>([^<]+)<\/span><span[^>]*>([^<]+)<\/span><\/span><\/a><\/li>/g,
      ),
    ].map((match) => [match[1], match[2]]);

  it("opens with Goal lit, the term carried and the filters in a closed sheet", async () => {
    const html = await page({ q: "ash" });
    expect(html).toContain("Advanced search");
    expect(html).toContain('value="ash"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).not.toContain("<dialog open");
    expect(html).toContain(">Show 28 results<");
    expect(names(html)[0]?.[0]).toBe("Ash");
  });

  it("narrows to a type and says the count", async () => {
    const html = await page({ q: "em", type: "mods" });
    const rows = names(html);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every(([, catalogue]) => catalogue?.startsWith("Mod"))).toBe(true);
    expect(html).toMatch(/\d+ results?/);
    expect(html).toContain(">1 on<");
    expect(html).toContain(">Show 45 results<");
  });

  it("lists by name with no term, and keeps out what is beyond reach on request", async () => {
    const all = names(await page({ type: "warframes" }));
    expect(all.length).toBe(20);
    const near = names(await page({ type: "warframes", reach: "1" }));
    expect(near.every(([, catalogue]) => !catalogue?.includes(" · "))).toBe(true);
  });

  it("says nothing matches", async () => {
    expect(await page({ q: "zzzzqx" })).toContain("Nothing matches.");
  });
});

describe("the item (spec 09, BR-51, BR-62)", () => {
  beforeEach(() => vi.stubGlobal("fetch", async () => Response.json({})));
  afterEach(() => vi.unstubAllGlobals());

  async function page(account: string, query: Record<string, string>): Promise<string> {
    jar.set("wf_account", { value: account, options: {} });
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: ItemPage } = await import("@/app/item/page");
    return renderToStaticMarkup(await ItemPage({ searchParams: Promise.resolve(query) }));
  }

  it("draws the top bar, You're on, the hero, View and the Overview's sections", async () => {
    const html = await page(DEMO_ACCOUNT_IDS.cy, { name: "Dante", from: "navigation" });
    expect(html).toContain('aria-label="Back"');
    expect(html).toContain(">Warframes<");
    expect(html).toContain("Origin &gt; Deimos");
    expect(html).toContain('href="/system?system=origin&amp;place=Deimos"');
    expect(html).toMatch(/>Warframe<[\s\S]*>Dante</);
    expect(html).toMatch(/aria-pressed="true"[^>]*>Overview</);
    expect(html).toMatch(/>How to get<[\s\S]*>Blueprints<[\s\S]*>Components</);
    expect(html).toContain("/item?name=Dante&amp;from=navigation&amp;view=steps#part-neuroptics");
    expect(html).toMatch(/>Armatus \(Deimos\)<[\s\S]*>Disruption</);
    expect(html).toContain(">70,000 Credits<");
    expect(html).not.toMatch(/<nav/);
  });

  it("opens an item beyond reach on Step by step, unless the link says Overview", async () => {
    const beyond = await page(ORDIS, { name: "Kuva Bramma", from: "goal" });
    expect(beyond).toMatch(/aria-pressed="true"[^>]*>Step by step</);
    expect(beyond).toContain(">Prerequisites<");
    const asked = await page(ORDIS, { name: "Kuva Bramma", from: "goal", view: "summary" });
    expect(asked).toMatch(/aria-pressed="true"[^>]*>Overview</);
    expect(asked).toContain(">Components<");
    expect(asked).not.toContain(">Prerequisites<");
  });

  it("draws the player's state on the hero, and Onkko's line for an item they have", async () => {
    const mastered = await page(DEMO_ACCOUNT_IDS.cy, { name: "Ash", from: "navigation" });
    expect(mastered).toContain(">Mastered<");
    expect(mastered).toContain("Well chosen.");
    const ranked = await page(ORDIS, { name: "Excalibur", from: "navigation" });
    expect(ranked).toContain(">Rank 17/30<");
    const absent = await page(DEMO_ACCOUNT_IDS.cy, { name: "Dante", from: "navigation" });
    expect(absent).not.toContain("Well chosen.");
    expect(absent).toContain("These will assist.");
  });

  it("names each planet of a resource's How to get, with no art (BR-90)", async () => {
    const html = await page(DEMO_ACCOUNT_IDS.cy, { name: "Ferrite", from: "goal" });
    expect(html).toMatch(/>Mercury<\/span><span[^>]*>Any mission</);
  });

  it("draws Step by step as cards under dividers, with no checkbox to tick (spec 10)", async () => {
    const html = await page(DEMO_ACCOUNT_IDS.cy, { name: "Dante", from: "goal", view: "steps" });
    for (const title of ["Prerequisites", "How to get", "Blueprints", "Components"]) {
      expect(html).toContain(`>${title}<`);
    }
    expect(html).not.toContain("Deimos specific");
    expect(html).toContain('id="part-neuroptics"');
    expect(html).not.toContain('type="checkbox"');
  });

  it("locks what waits on an unmet Mastery Rank for Ordis (BR-63)", async () => {
    const html = await page(ORDIS, { name: "Kuva Sobek", from: "goal", view: "steps" });
    expect(html).toContain("Needs Mastery Rank 15. You are Mastery Rank 2.");
    expect(html).toContain(">Locked<");
  });

  it("opens a quest from Goal in the same grammar (BR-37)", async () => {
    const html = await page(ORDIS, { name: "The Second Dream", from: "goal", view: "steps" });
    expect(html).toContain(">Quest<");
    expect(html).toContain(">Quests<");
    expect(html).toContain(">Start The Second Dream<");
    expect(html).toContain("Complete Natah");
  });

  it("says where a quest's Railjack and Amp come from, each with its wiki link (BR-37)", async () => {
    const html = await page(ORDIS, { name: "The New War", from: "goal", view: "steps" });
    expect(html).toContain(">Have a Railjack<");
    expect(html).toContain("Rising Tide gives you yours");
    expect(html).toContain('href="https://wiki.warframe.com/w/Railjack"');
    expect(html).toContain('href="https://wiki.warframe.com/w/Amp"');
    expect(html).not.toContain(">Stages<");
  });

  it("opens a game mode from Goal in the same grammar, reached from Milestones alone (BR-37)", async () => {
    const html = await page(ORDIS, { name: "The Steel Path", from: "goal", view: "steps" });
    expect(html).toContain(">Game mode<");
    expect(html).toContain(">Milestones<");
    expect(html).toContain(">Clear every node of the Star Chart<");
    expect(html).toContain("Earth still has nodes left.");
    expect(html).toContain(">Unlock The Steel Path<");
    expect(html).not.toContain(">What you get<");
    expect(html).toContain('href="/system?system=origin&amp;place=Earth"');
    const { GET } = await import("@/app/api/search/route");
    const response = await GET(new NextRequest("http://localhost/api/search?q=Steel%20Path"));
    const body = (await response.json()) as { results: { name: string }[] };
    expect(body.results.map((hit) => hit.name)).not.toContain("The Steel Path");
  });

  it("tells a Kuva weapon's Overview by the Larvling and the Lich, in words", async () => {
    const html = await page(ORDIS, { name: "Kuva Bramma", from: "goal", view: "summary" });
    expect(html).toContain(">Find a Kuva Larvling<");
    expect(html).toContain(">Vanquish a Kuva Lich<");
    expect(html).not.toContain("KuvaLiches.jpg");
  });

  it("names the place the Summary's first line names (BR-51)", async () => {
    const serration = await page(DEMO_ACCOUNT_IDS.cy, { name: "Serration", from: "navigation" });
    expect(serration).toMatch(/Origin &gt; Mercury[\s\S]*>Suisei \(Mercury\)</);
    const spores = await page(DEMO_ACCOUNT_IDS.cy, { name: "Nano Spores", from: "resume" });
    expect(spores).toContain("Origin &gt; Deimos");
  });

  it("gives a relic-built Prime no You're on", async () => {
    const html = await page(DEMO_ACCOUNT_IDS.cy, { name: "Gyre Prime", from: "resume" });
    expect(html).not.toContain("You&#x27;re on");
    expect(html).toContain(">Blueprints<");
  });

  it("draws a resource with no state and How to get", async () => {
    const html = await page(DEMO_ACCOUNT_IDS.cy, { name: "Nano Spores", from: "resume" });
    expect(html).toContain(">Resources<");
    expect(html).toMatch(/>Resource<[\s\S]*>Nano Spores</);
    expect(html).toContain(">How to get<");
    expect(html).not.toMatch(/Rank \d+\/\d+|>Mastered</);
  });

  it("says to keep an item other recipes take, and how many each takes (spec 09)", async () => {
    const bolto = await page(ORDIS, { name: "Bolto", from: "navigation" });
    expect(bolto).toMatch(/>Bolto<[\s\S]*>Keep it to build<[\s\S]*>View</);
    expect(bolto).toContain(">Akbolto ×2<");
    expect(bolto).toContain(">Hystrix ×1<");
    const dante = await page(ORDIS, { name: "Dante", from: "navigation" });
    expect(dante).not.toContain("Keep it to build");
  });

  it("returns to the tab's screen when the item is not in the catalog", async () => {
    await expect(page(ORDIS, { name: "Not a thing", from: "resume" })).rejects.toThrow("/catch-up");
  });
});

describe("the Mastery Rank (spec 04, spec 08, spec 10)", () => {
  beforeEach(() => vi.stubGlobal("fetch", async () => Response.json({})));
  afterEach(() => vi.unstubAllGlobals());

  async function profile(account: string): Promise<string> {
    jar.set("wf_account", { value: account, options: {} });
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: ProfilePage } = await import("@/app/profile/page");
    return renderToStaticMarkup(await ProfilePage({ searchParams: Promise.resolve({}) }));
  }

  async function goal(account: string): Promise<string> {
    jar.set("wf_account", { value: account, options: {} });
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: RankPage } = await import("@/app/goals/rank/page");
    return renderToStaticMarkup(await RankPage());
  }

  it("draws the player's rank on Profile, opening the goal, with no chips", async () => {
    const html = await profile(DEMO_ACCOUNT_IDS.cy);
    expect(html).toMatch(/>Cy<[\s\S]*>Mastery Rank 27<[\s\S]*role="progressbar"/);
    expect(html).toMatch(/<a [^>]*href="\/goals\/rank"[\s\S]*% to Rank 28[\s\S]*See the way/);
    expect(html).not.toContain(">Rank these to get there<");
  });

  it("lays out the shortest way and the test on the goal", async () => {
    const html = await goal(DEMO_ACCOUNT_IDS.cy);
    expect(html).toMatch(/>Mastery Rank<[\s\S]*>Rank 28</);
    expect(html).toMatch(/>The shortest way<[\s\S]*>The test</);
    expect(html).toContain(">Take the Rank 28 test<");
  });
});

describe("connecting again (BR-100)", () => {
  const KOUMEI = "/item?name=Koumei&from=navigation&view=steps";

  async function connected(accountId: string): Promise<unknown> {
    const { connect } = await import("@/app/actions");
    const form = new FormData();
    form.set("accountId", accountId);
    return connect({ value: "", reason: null, retryAt: null }, form);
  }

  it("returns the same account to its last page", async () => {
    jar.set("wf_account", { value: ORDIS, options: {} });
    jar.set("wf_page", { value: KOUMEI, options: {} });
    await expect(connected(ORDIS)).rejects.toMatchObject({ url: KOUMEI });
  });

  it("takes another account, or a new one, to its own entrance", async () => {
    jar.set("wf_page", { value: KOUMEI, options: {} });
    await expect(connected(ORDIS)).rejects.toMatchObject({ url: "/features" });
    jar.set("wf_account", { value: DEMO_ACCOUNT_IDS.cy, options: {} });
    await expect(connected(ORDIS)).rejects.toMatchObject({ url: "/features" });
  });

  it("ignores a page that is not the app's, or that comes before an account", async () => {
    for (const value of ["//example.com/x", "https://example.com/", "/connect?reason=down", "/"]) {
      jar.set("wf_account", { value: ORDIS, options: {} });
      jar.set("wf_page", { value, options: {} });
      await expect(connected(ORDIS)).rejects.toMatchObject({ url: "/features" });
    }
  });

  it("forgets the page and its scroll with the account", async () => {
    jar.set("wf_account", { value: ORDIS, options: {} });
    jar.set("wf_page", { value: KOUMEI, options: {} });
    jar.set("wf_scroll", { value: "800/x", options: {} });
    const { disconnect } = await import("@/app/actions");
    await expect(disconnect()).rejects.toMatchObject({ url: "/connect" });
    expect(jar.has("wf_page") || jar.has("wf_scroll")).toBe(false);
  });
});

describe("the notice after an update (BR-93)", () => {
  const VERSION = APP_NEWS.version;
  const NOTICE = "Archive updated";

  beforeEach(() => {
    vi.stubEnv("WF_EDITION", "app");
    vi.stubEnv("WF_APP_VERSION", VERSION);
    jar.set("wf_tour", { value: "seen", options: {} });
  });

  afterEach(() => vi.unstubAllEnvs());

  async function resume(step?: string): Promise<string> {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: CatchUpPage } = await import("@/app/catch-up/page");
    return renderToStaticMarkup(
      await CatchUpPage({ searchParams: Promise.resolve(step ? { step } : {}) }),
    );
  }

  const updated = () => jar.set("wf_account", { value: ORDIS, options: {} });

  it("shows to a player whose device knew no version, until they close it", async () => {
    updated();
    expect(await resume()).toContain(NOTICE);
    await (await import("@/app/actions")).endNews();
    expect(jar.get("wf_news")?.value).toBe(VERSION);
    expect(await resume()).not.toContain(NOTICE);
  });

  it("shows again when the version seen was another", async () => {
    updated();
    jar.set("wf_news", { value: "0.0.1", options: {} });
    expect(await resume()).toContain(NOTICE);
  });

  it("is not shown to someone who has just connected for the first time", async () => {
    const form = new FormData();
    form.set("profile", "ordis");
    const { demo } = await import("@/app/actions");
    await expect(demo(form)).rejects.toBeInstanceOf(Redirected);
    expect(jar.get("wf_news")?.value).toBe(VERSION);
    expect(await resume()).not.toContain(NOTICE);
  });

  it("still waits for a player who updated while disconnected", async () => {
    jar.set("wf_news", { value: "0.0.1", options: {} });
    const { connect } = await import("@/app/actions");
    const form = new FormData();
    form.set("accountId", ORDIS);
    await expect(connect({ value: "", reason: null, retryAt: null }, form)).rejects.toBeInstanceOf(
      Redirected,
    );
    expect(jar.get("wf_news")?.value).toBe("0.0.1");
    expect(await resume()).toContain(NOTICE);
  });

  it("gives way to the first tour", async () => {
    updated();
    jar.delete("wf_tour");
    const html = await resume();
    expect(html).toContain("1 of 4");
    expect(html).not.toContain(NOTICE);
  });

  it("shows on whichever screen the app opened, an item or a step with no tab bar", async () => {
    updated();
    expect(await resume("resume")).toContain(NOTICE);
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: ItemPage } = await import("@/app/item/page");
    const query = { name: "Koumei", from: "navigation", view: "steps" };
    expect(
      renderToStaticMarkup(await ItemPage({ searchParams: Promise.resolve(query) })),
    ).toContain(NOTICE);
  });

  it("is not shown on the demo site", async () => {
    updated();
    vi.stubEnv("WF_EDITION", "demo");
    expect(await resume()).not.toContain(NOTICE);
  });

  it("outlives Disconnect, since it belongs to the device", async () => {
    updated();
    const { disconnect, endNews } = await import("@/app/actions");
    await endNews();
    await expect(disconnect()).rejects.toMatchObject({ url: "/connect" });
    expect(jar.get("wf_news")?.value).toBe(VERSION);
  });
});
