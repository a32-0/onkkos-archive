import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { Profile } from "@/screens/shell/Profile";
import type * as ReadCycle from "@/screens/shell/read-cycle";
import type { ShellChrome } from "@/screens/shell/voice";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, back: () => {} }),
}));

vi.mock("@/screens/shell/read-cycle", async (original) => ({
  ...(await original<typeof ReadCycle>()),
  useLocalTime: () => "9:30 AM",
}));

const READ_AT = Date.UTC(2026, 9, 14, 3, 30);

function profile(failedAt: number | null): string {
  const nothing = async () => {};
  const chrome: ShellChrome = {
    player: {
      name: "Cy",
      avatar: null,
      masteryRank: 27,
      minutesSinceRead: 12,
      nextReadAt: READ_AT,
      fresh: false,
      failedAt,
      toast: null,
    },
    voice: { met: true, on: true },
    relief: "on",
    motion: null,
    keepsSpot: false,
    tour: false,
    news: false,
    unlocks: null,
    disconnect: nothing,
    setOnkko: nothing,
    setRelief: nothing,
    setMotion: nothing,
    endUnlocks: nothing,
    endTour: nothing,
    endNews: nothing,
    resetTour: nothing,
  };
  return renderToStaticMarkup(createElement(Profile, { chrome, tab: null, back: "/system" }));
}

describe("the read's alert in Profile (BR-07, BR-69)", () => {
  it.each([
    ["the read cycle", null, "Data is read every", "Warframe didn’t answer"],
    ["the failed read", READ_AT, "Warframe didn’t answer", "Data is read every"],
  ])("puts %s between About and Disconnect, alone", (_, failedAt, shown, hidden) => {
    const html = profile(failedAt);
    expect(html).not.toContain(hidden);
    expect(html.indexOf(shown)).toBeGreaterThan(html.indexOf("Share feedback"));
    expect(html.indexOf(shown)).toBeLessThan(html.indexOf("Disconnect"));
  });
});
