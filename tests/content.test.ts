import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { APP_NEWS } from "@/content/app-news";
import { DESKTOP } from "@/content/desktop";
import { LEGENDARY_FROM, SHELL } from "@/content/nav";
import { gameRules } from "@/infra/wiki/rules";
import { feedbackForm, releaseNotes } from "@/routes";

describe("the player's rank title (spec 04)", () => {
  it("names each rank as the wiki's Mastery Rank page does", () => {
    expect(SHELL.rankTitle(0)).toBe("Unranked");
    expect(SHELL.rankTitle(1)).toBe("Initiate");
    expect(SHELL.rankTitle(27)).toBe("Gold Sage");
    expect(SHELL.rankTitle(29)).toBe("Middle Master");
    expect(SHELL.rankTitle(30)).toBe("True Master");
  });

  it("has a title for every rank before the Legendary ones the wiki counts", () => {
    expect(LEGENDARY_FROM).toBe(gameRules().mastery.ranks.lastPlain + 1);
  });

  it("counts the legendary ranks past True Master", () => {
    expect(SHELL.rankTitle(31)).toBe("Legendary 1");
    expect(SHELL.rankTitle(35)).toBe("Legendary 5");
  });
});

describe("Profile's update states (spec 13)", () => {
  it("say what Profile — App — Check states draws", () => {
    expect(SHELL.downloading("0.2.0")).toBe("Downloading 0.2.0…");
    expect(SHELL.installsOnRestart("0.2.0")).toBe("0.2.0 installs on restart");
    expect(SHELL.restartNow).toBe("Restart now");
  });
});

describe("the app's two starting frames (spec 13)", () => {
  it("say what Desktop — Starting and Desktop — Can't start draw", () => {
    expect(DESKTOP.opening).toBe("Onkko is opening the archive...");
    expect(DESKTOP.cantStart).toEqual([
      "Onkko's Archive couldn't start.",
      "Please restart the app.",
    ]);
    expect(DESKTOP.restart).toBe("Restart");
  });
});

describe("the notice after an update (BR-93)", () => {
  it("has its notes written for the version the app is about to ship", () => {
    const { version } = JSON.parse(readFileSync("desktop/package.json", "utf8")) as {
      version: string;
    };
    expect(APP_NEWS.version).toBe(version);
  });

  it("holds one to three notes, none of them empty", () => {
    expect(APP_NEWS.notes.length).toBeGreaterThanOrEqual(1);
    expect(APP_NEWS.notes.length).toBeLessThanOrEqual(3);
    for (const { title, line } of APP_NEWS.notes) {
      expect(title.trim()).not.toBe("");
      expect(line.trim()).not.toBe("");
    }
  });
});

describe("the feedback form (BR-99)", () => {
  it("carries the app's version and nothing else", () => {
    const { searchParams } = new URL(feedbackForm("2.7.0"));
    expect([...searchParams]).toEqual([["version", "2.7.0"]]);
  });

  it("says web on the demo site, which has no version", () => {
    expect(new URL(feedbackForm(null)).searchParams.get("version")).toBe("web");
  });

  it("opens from the desktop window, as the release notes do", () => {
    const source = readFileSync("desktop/src/links.ts", "utf8");
    const allowed = /new Set\(\[([^\]]*)\]\)/.exec(source)?.[1] ?? "";
    for (const url of [feedbackForm("2.7.0"), releaseNotes("2.7.0")]) {
      expect(allowed).toContain(`"${new URL(url).hostname}"`);
    }
  });
});
