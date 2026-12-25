import { describe, expect, it } from "vitest";

import type { CatalogItem } from "@/domain/catalog/items";
import type { RankProgress } from "@/domain/profile/mastery-rank";
import { builtIntoChips } from "@/screens/item/view";
import type { ItemFacts } from "@/screens/item/state";
import { profileRank, rankCard, rankOverview, rankSteps } from "@/screens/rank/view";

import { testCatalog } from "./helpers";

const catalog = testCatalog();

function item(name: string): CatalogItem {
  const found = catalog.find((one) => one.name === name);
  if (!found) throw new Error(`${name} is not in the catalog`);
  return found;
}

type Progress = Extract<RankProgress, { state: "progress" }>;

function progress(over: Partial<Progress> = {}): Progress {
  return {
    state: "progress",
    rank: 8,
    next: 9,
    share: 0.92,
    full: false,
    gilds: false,
    left: 3_000,
    shown: [
      { item: item("Lex"), rank: 12, left: 1_800 },
      { item: item("Boltor"), rank: 18, left: 1_200 },
    ],
    rest: [],
    covers: true,
    newWeapons: 1,
    newWeaponRank: 30,
    ways: [
      { kind: "warframe", maxRank: 30, count: 1, worth: 6_000, covers: true },
      { kind: "weapon", maxRank: 30, count: 1, worth: 3_000, covers: true },
      { kind: "yours", count: 2, worth: 1_500, covers: true },
      { kind: "node", count: 4, worth: 60, covers: false },
    ],
    unlocks: [],
    ...over,
  };
}

const HREF = "/goals/rank";

describe("rankCard", () => {
  it("asks to reach the next rank, naming what takes the player there", () => {
    expect(rankCard(progress(), HREF)).toEqual({
      seal: "9",
      title: "Reach Mastery Rank 9",
      line: "Ranking Lex and Boltor takes you there.",
      href: HREF,
    });
  });

  it("asks for the test once the bar is full", () => {
    expect(rankCard(progress({ full: true, share: 1, shown: [] }), HREF)?.title).toBe(
      "Take the Rank 9 test",
    );
  });

  it("is gone at the highest rank, and when the profile cannot tell", () => {
    expect(rankCard({ state: "highest", rank: 36 }, HREF)).toBeNull();
    expect(rankCard(null, HREF)).toBeNull();
  });
});

describe("rankOverview", () => {
  it("keeps the items beyond the three it shows for the More chip", () => {
    const view = rankOverview(
      progress({
        shown: [
          { item: item("Lex"), rank: 12, left: 1_800 },
          { item: item("Boltor"), rank: 18, left: 1_200 },
          { item: item("Paris"), rank: 2, left: 2_800 },
        ],
        rest: [
          { item: item("Braton"), rank: 20, left: 1_000 },
          { item: item("Koumei"), rank: 26, left: 800 },
        ],
      }),
      {},
      null,
      "goal",
    );
    expect(view.left?.chips.map((chip) => chip.label)).toEqual(["Lex", "Boltor", "Paris"]);
    expect(view.left?.chips.map((chip) => chip.href)).toEqual([
      "/item?name=Lex&from=goal",
      "/item?name=Boltor&from=goal",
      "/item?name=Paris&from=goal",
    ]);
    expect(view.left?.more).toMatchObject({ label: "+2", name: "Show 2 more below max rank" });
    expect(view.left?.more?.chips.map((chip) => [chip.label, chip.href])).toEqual([
      ["Braton", "/item?name=Braton&from=goal"],
      ["Koumei", "/item?name=Koumei&from=goal"],
    ]);
    expect(view.figure).toBe("92%");
  });

  it("has no More chip when the items it shows are all there are", () => {
    expect(rankOverview(progress(), {}, null, "goal").left?.more).toBeUndefined();
  });

  it("shows an empty state when nothing is left to rank", () => {
    const view = rankOverview(progress({ shown: [], covers: false }), {}, null, "goal");
    expect(view.left).toBeUndefined();
    expect(view.empty?.title).toBe("Everything you own is at max rank");
  });

  it("says a failed test can be tried again right away", () => {
    const view = rankOverview(progress({ full: true, share: 1, shown: [] }), {}, null, "goal");
    expect(view.empty?.line).toBe(
      "Take it in the game. If you fail, you can try again right away.",
    );
  });

  it("closes in the mastered colour at the highest rank", () => {
    const view = rankOverview({ state: "highest", rank: 36 }, {}, null, "goal");
    expect(view.highest).toBe(true);
    expect(view.label).toBe("The highest rank there is");
    expect(view.empty).toBeUndefined();
  });
});

describe("profileRank", () => {
  it("shows the way there as a link, with no chips", () => {
    const view = profileRank(progress(), "glyph.png", HREF);
    expect(view).toMatchObject({
      art: "glyph.png",
      figure: "92% to Rank 9",
      label: "See the way",
      href: HREF,
    });
    expect(view.left).toBeUndefined();
    expect(view.empty).toBeUndefined();
  });

  it("has no empty state: not for the test, nothing to rank or the highest rank", () => {
    const ready = profileRank(progress({ full: true, share: 1, shown: [] }), null, HREF);
    expect(ready.label).toBe("See the test");
    expect(ready.empty).toBeUndefined();
    expect(profileRank(progress({ shown: [] }), null, HREF).empty).toBeUndefined();
    const highest = profileRank({ state: "highest", rank: 36 }, null, HREF);
    expect(highest.href).toBeUndefined();
    expect(highest.empty).toBeUndefined();
  });
});

describe("rankSteps", () => {
  it("lays out every way, the most mastery a piece first and marked, then the test", () => {
    const view = rankSteps(progress());
    expect(view.blocks.map((block) => block.title)).toEqual(["The shortest way", "The test"]);
    const rows = view.blocks[0]?.cards[0]?.groups[0]?.rows ?? [];
    expect(rows.map((row) => [row.title, row.best, row.alternative])).toEqual([
      ["Rank a new Warframe, companion or Archwing (Most mastery)", true, false],
      ["Or rank a new weapon", false, true],
      ["Or rank Lex and Boltor to 30", false, true],
      ["Or complete 4 Star Chart nodes", false, true],
    ]);
    expect(rows[2]?.detail).toBe("You took them to ranks 12 and 18. That is enough for Rank 9.");
    expect(rows[3]?.detail).toBe(
      "A node gives its mastery once, and again on the Steel Path. The 4 nodes you have left take you part of the way.",
    );
  });

  it("writes the points and ranks it is given, not its own", () => {
    const view = rankSteps(
      progress({
        ways: [
          { kind: "necramech", maxRank: 50, count: 1, worth: 10_000, covers: true },
          { kind: "forty", maxRank: 45, count: 2, worth: 4_500, covers: true },
          { kind: "intrinsic", count: 3, worth: 1_600, covers: true },
        ],
      }),
    );
    const rows = view.blocks[0]?.cards[0]?.groups[0]?.rows ?? [];
    expect(rows.map((row) => row.detail)).toEqual([
      "A Necramech goes to rank 50 and gives 10,000 mastery, so one covers what is left.",
      "Kuva, Tenet and Coda weapons, and a few others, go to rank 45 and give 4,500 mastery, so 2 cover what is left.",
      "Each rank of a Railjack or Drifter Intrinsic gives 1,600 mastery, so 3 cover what is left.",
    ]);
    expect(rows[1]?.title).toBe("Or rank 2 new weapons that go to rank 45");
  });

  it("leaves only the test when the bar is full", () => {
    const view = rankSteps(progress({ full: true, shown: [] }));
    expect(view.blocks.map((block) => block.title)).toEqual(["The test"]);
    expect(view.blocks[0]?.cards[0]?.groups[0]?.rows[0]?.detail).toBe(
      "Take it in the game once your bar is full. If you fail, you can try again right away.",
    );
  });
});

describe("builtIntoChips", () => {
  const facts = (builtInto: ItemFacts["builtInto"]) => ({ builtInto }) as ItemFacts;

  it("dims a recipe already mastered", () => {
    const chips = builtIntoChips(
      facts([
        { name: "Akbolto", count: 2, icon: null, done: false },
        { name: "Hystrix", count: 1, icon: null, done: true },
      ]),
      "goal",
    );
    expect(chips.map((chip) => chip.href)).toEqual([
      "/item?name=Akbolto&from=goal",
      "/item?name=Hystrix&from=goal",
    ]);
    expect(chips.map((chip) => [chip.label, chip.state])).toEqual([
      ["Akbolto ×2", "default"],
      ["Hystrix ×1", "done"],
    ]);
  });

  it("is gone once every recipe is mastered", () => {
    expect(
      builtIntoChips(facts([{ name: "Hystrix", count: 1, icon: null, done: true }]), "goal"),
    ).toEqual([]);
  });
});
