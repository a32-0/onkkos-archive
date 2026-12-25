import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { SHELL } from "@/content/nav";
import { Profile } from "@/screens/shell/Profile";
import { readCycle, staleLine, type ShellPlayer } from "@/screens/shell/read-cycle";
import { Shell, type ShellBar } from "@/screens/shell/Shell";
import { openedFrom, tabItems, type ShellTab } from "@/screens/shell/tabs";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, back: () => {} }),
}));

const READ_AT = Date.UTC(2026, 9, 14, 3, 30);
const MINUTE = 60_000;

const PLAYER: ShellPlayer = {
  name: "Cy",
  avatar: null,
  masteryRank: 27,
  minutesSinceRead: 12,
  nextReadAt: READ_AT + 12 * 60 * MINUTE,
  fresh: false,
  failedAt: null,
  toast: null,
};

const text = (parts: readonly { text: string }[]) => parts.map((part) => part.text).join("");

const CHROME = {
  player: PLAYER,
  voice: { met: true, on: true },
  performance: "off" as const,
  keepsSpot: false,
  tour: false,
  news: false,
  unlocks: null,
  disconnect: async () => {},
  setOnkko: async () => {},
  setPerformance: async () => {},
  endUnlocks: async () => {},
  endTour: async () => {},
  endNews: async () => {},
  resetTour: async () => {},
};

function shell(tab: ShellTab | null, tabs: boolean, bar?: ShellBar): string {
  return renderToStaticMarkup(
    Shell({ chrome: CHROME, tab, tabs, bar, children: createElement("p", null, "body") }),
  );
}

describe("the look chosen in Profile (BR-95)", () => {
  const profile = (look: { performance?: "on" | "off" }) =>
    renderToStaticMarkup(
      createElement(Profile, { chrome: { ...CHROME, ...look }, tab: null, back: "/system" }),
    );

  it("offers Performance mode alone, off until the player says otherwise", () => {
    const html = profile({});
    expect(html).toContain("Performance mode");
    expect(html).not.toContain("Planet textures");
    expect(html).not.toContain("Animations");
    expect(html).toContain('data-performance="off"');
  });

  it("tells the page what was chosen", () => {
    expect(profile({ performance: "on" })).toContain('data-performance="on"');
    const row = (html: string) => /<button[^>]*aria-label="Performance mode"[^>]*>/.exec(html)?.[0];
    expect(row(profile({ performance: "on" }))).toContain('aria-checked="true"');
    expect(row(profile({}))).toContain('role="switch"');
    expect(row(profile({}))).toContain('aria-checked="false"');
  });
});

describe("the tab bar (spec 04)", () => {
  it("holds Star Chart, Catch up and Search, in that order, on their routes", () => {
    expect(tabItems(null).map(({ label, icon, href }) => [label, icon, href])).toEqual([
      ["Star Chart", "explore", "/system"],
      ["Catch up", "hourglass", "/catch-up"],
      ["Search", "search", "/goals"],
    ]);
  });

  it("lights only the screen's tab", () => {
    expect(tabItems("resume").map((item) => item.active)).toEqual([false, true, false]);
    expect(tabItems(null).some((item) => item.active)).toBe(false);
  });

  it("lights on an item the tab its link came from, and none for anything else", () => {
    expect(openedFrom("goal")).toBe("goal");
    expect(openedFrom("navigation")).toBe("navigation");
    expect(openedFrom("map")).toBeNull();
    expect(openedFrom(null)).toBeNull();
    expect(openedFrom(undefined)).toBeNull();
  });
});

describe("the read cycle (BR-07)", () => {
  it("reads as the frame draws it, with the next read in the player's own time", () => {
    expect(text(readCycle(PLAYER, "9:30 AM"))).toBe(
      "Data is read every 12 hours. Last read: 12 minutes ago. Next: 9:30 AM.",
    );
  });

  it("bolds the period, the age and the next read", () => {
    const strong = readCycle({ ...PLAYER, minutesSinceRead: 0 }, "9:30 AM").filter(
      (part) => part.strong,
    );
    expect(strong.map((part) => part.text)).toEqual([
      "12 hours",
      "less than a minute ago",
      "9:30 AM",
    ]);
  });

  it("gives way, after a failed read, to the band with the data's age and the next try (BR-69)", () => {
    const stale = { ...PLAYER, minutesSinceRead: 14 * 60, failedAt: READ_AT };
    expect(staleLine(stale, "9:30 PM")).toBe(
      "Warframe didn’t answer. You’re seeing your data from 14 hours ago. We’ll try again at 9:30 PM.",
    );
  });

  it("says how long ago in whole words", () => {
    expect(SHELL.age(0, true)).toBe("just now");
    expect(SHELL.age(0, false)).toBe("less than a minute ago");
    expect(SHELL.age(1, false)).toBe("1 minute ago");
    expect(SHELL.age(59, false)).toBe("59 minutes ago");
    expect(SHELL.age(60, false)).toBe("1 hour ago");
    expect(SHELL.age(11 * 60 + 59, false)).toBe("11 hours ago");
  });
});

describe("the shell around a screen (spec 04)", () => {
  it("shows the chip and the tab bar, with the screen's tab lit", () => {
    const html = shell("navigation", true);
    expect(html).toContain('href="/profile?from=navigation"');
    expect(html.match(/<nav /g)).toHaveLength(1);
    const lit = html.match(/<a [^>]*aria-current="page"[^>]*>/g) ?? [];
    expect(lit).toHaveLength(1);
    expect(lit.every((link) => link.includes('href="/system"'))).toBe(true);
    expect(html).toContain("<main");
  });

  it("shows the chip without the tab bar for Catch up's onboarding entrance (BR-41)", () => {
    const html = shell("resume", false);
    expect(html).toContain('href="/profile?from=resume"');
    expect(html).not.toContain("<nav");
  });

  it("makes the wordmark the way home, to the Star Chart", () => {
    const html = shell("goal", true);
    const header = /<header[\s\S]*?<\/header>/.exec(html)?.[0] ?? "";
    expect(header).toMatch(
      /<a [^>]*href="\/system"[^>]*><svg[^>]*aria-label="Onkko&#x27;s Archive"/,
    );
  });

  it("opens a page under a tab with the top bar in place of the header, and no tab bar", () => {
    const html = shell("resume", true, { title: "Warframes", back: "/catch-up" });
    expect(html).toContain('aria-label="Back"');
    expect(html).toContain('href="/catch-up"');
    expect(html).toContain("Warframes");
    expect(html).not.toContain('href="/profile?from=resume"');
    expect(html).not.toContain("<nav ");
  });

  it("holds Profile with Disconnect, and no time until the browser can write it locally", () => {
    const html = renderToStaticMarkup(
      createElement(Profile, { chrome: CHROME, tab: "goal", back: "/goals" }),
    );
    expect(html).toContain("Profile");
    expect(html).toContain("Mastery Rank 27");
    expect(html).toContain("Gold Sage");
    expect(html).toContain("Disconnect");
    expect(html).not.toContain("Data is read every");
  });

  it("offers Check in the app, and leaves updates to the Store when it came from there", () => {
    const own = renderToStaticMarkup(
      createElement(Profile, { chrome: CHROME, tab: "goal", back: "/goals", version: "0.2.0" }),
    );
    expect(own).toContain("0.2.0");
    expect(own).toContain(">Check<");
    expect(own).not.toContain("Through the Microsoft Store");
    const store = renderToStaticMarkup(
      createElement(Profile, {
        chrome: CHROME,
        tab: "goal",
        back: "/goals",
        version: "0.2.0",
        store: true,
      }),
    );
    expect(store).toContain("Through the Microsoft Store");
    expect(store).not.toContain(">Check<");
  });

  it("links the version to its release notes on GitHub, in the browser", () => {
    const html = renderToStaticMarkup(
      createElement(Profile, { chrome: CHROME, tab: "goal", back: "/goals", version: "0.2.0" }),
    );
    const link =
      /<a [^>]*href="https:\/\/github\.com\/a32-0\/onkkos-archive\/releases\/tag\/v0\.2\.0"[^>]*>/.exec(
        html,
      )?.[0] ?? "";
    expect(link).toContain('target="_blank"');
    expect(link).toContain('aria-label="Version 0.2.0: release notes on GitHub"');
    expect(html).toContain('0.2.0<span aria-hidden="true"> ↗</span></a>');
  });

  it("says what was unlocked on a page under the top bar too (BR-96)", () => {
    const unlock = {
      key: "item:koumei",
      mark: { kind: "icon", icon: "bolt", tone: "green" } as const,
      state: "Mastered",
      name: "Koumei",
      next: "Nothing left on Earth",
      action: "Go to Earth",
      href: "/system",
    };
    const chrome = { ...CHROME, unlocks: { shown: [unlock], more: 0 } };
    const html = renderToStaticMarkup(
      createElement(Profile, { chrome, tab: "goal", back: "/goals" }),
    );
    expect(html).toContain("Koumei");
    expect(html).toContain("Go to Earth");
  });

  it("asks before Disconnect forgets the account", () => {
    const html = renderToStaticMarkup(
      createElement(Profile, { chrome: CHROME, tab: "goal", back: "/goals" }),
    );
    const dialog = html.slice(html.indexOf("<dialog"), html.indexOf("</dialog>"));
    expect(dialog).toContain("Disconnect?");
    expect(dialog).toContain("Your Warframe account isn’t touched.");
    expect(dialog).toContain('type="submit"');
    expect(dialog).toContain("Cancel");
    expect(html.match(/<button type="submit"[^>]*>Disconnect<\/button>/g)).toHaveLength(1);
    expect(dialog).toMatch(/<button type="submit"[^>]*>Disconnect<\/button>/);
  });
});
