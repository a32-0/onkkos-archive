import { describe, expect, it } from "vitest";

import { rankProgress, rankThreshold } from "@/domain/profile/mastery-rank";
import type { RawItem } from "@/domain/catalog/items";
import { masteryCatalog, readItems } from "@/infra/catalog/items";
import type { RawProfile } from "@/domain/types/profile";

import { CY, fixture, NEW_PLAYER, testCatalog, testData } from "./helpers";

const catalog = testCatalog();
const {
  nodes,
  rules: { mastery: rules },
} = testData().wiki;
const HIGHEST_RANK = rules.ranks.highest;
const sources = { catalog, weights: masteryCatalog(), nodes, rules };

function weapon(name: string) {
  const item = catalog.find((one) => one.name === name);
  if (!item) throw new Error(`${name} is not in the catalog`);
  return item;
}

function profileWith(level: number, ranks: Record<string, number>): RawProfile {
  return {
    PlayerLevel: level,
    LoadOutInventory: {
      XPInfo: Object.entries(ranks).map(([name, rank]) => {
        const item = weapon(name);
        return { ItemType: item.uniqueName, XP: item.affinityFactor * rank * rank };
      }),
    },
  };
}

function masteryOf(name: string): number {
  const weights = masteryCatalog();
  const item = readItems<RawItem>().find((one) => one.name === name && weights.has(one.uniqueName));
  const weight = item && weights.get(item.uniqueName);
  return weight ? (weight.factor / 5) * weight.maxRank : 0;
}

describe("what an item gives at max rank (BR-76)", () => {
  it.each([
    ["Shwaak Prism", 3_000],
    ["Mote Prism", 3_000],
    ["Sirocco", 3_000],
    ["Sporelacer", 3_000],
    ["Vermisplicer", 3_000],
    ["Tombfinger", 3_000],
    ["Akaten", 3_000],
    ["Kuva Bramma", 4_000],
    ["Venari", 6_000],
    ["Venari Prime", 6_000],
    ["Laika", 6_000],
    ["Para Moa", 6_000],
    ["Hec Hound", 6_000],
    ["Bad Baby", 6_000],
    ["Sirius & Orion", 6_000],
    ["Voidrig", 8_000],
    ["Orion & Sirius", 0],
    ["Exalted Blade", 0],
    ["Certus Brace", 0],
    ["Adlet Core", 0],
  ])("%s gives %i", (name, mastery) => {
    expect(masteryOf(name)).toBe(mastery);
  });

  it("knows the eight Amp Prisms", () => {
    const prisms = readItems<RawItem>().filter(
      (item) => item.name.endsWith(" Prism") && masteryCatalog().has(item.uniqueName),
    );
    expect(prisms).toHaveLength(8);
  });

  it("counts the Plexus, which no source lists", () => {
    const profile = profileWith(1, { Lex: 12 });
    const plexus = "/Lotus/Types/Game/CrewShip/RailJack/DefaultHarness";
    const before = rankProgress(profile, sources);
    profile.LoadOutInventory?.XPInfo?.push({ ItemType: plexus, XP: 1_000 * 10 ** 2 });
    const after = rankProgress(profile, sources);
    if (before?.state !== "progress" || after?.state !== "progress") throw new Error("no progress");
    expect(rankThreshold(2, rules) - after.left).toBe(1_200 + 2_000);
  });

  it("ranks a MOA and a K-Drive with a companion's affinity, not a weapon's", () => {
    for (const name of ["Para Moa", "Bad Baby"]) expect(weapon(name).affinityFactor).toBe(1_000);
  });
});

describe("the points the wiki gives (BR-76)", () => {
  it("are what the catalogue's own weights add up to", () => {
    for (const [name, rule] of [
      ["Lex", rules.weapon],
      ["Kuva Bramma", rules.forty],
      ["Sirius & Orion", rules.warframe],
      ["Voidrig", rules.necramech],
    ] as const) {
      expect(masteryOf(name), name).toBe(rule.points);
      expect(weapon(name).maxRank, name).toBe(rule.maxRank);
    }
  });
});

describe("what the profile cannot tell apart: gilded or not (BR-76)", () => {
  function gilds(name: string): boolean {
    const weights = masteryCatalog();
    const item = readItems<RawItem>().find(
      (one) => one.name === name && weights.has(one.uniqueName),
    );
    if (!item) throw new Error(`${name} gives no mastery`);
    const profile = profileWith(1, { Lex: 12 });
    profile.LoadOutInventory?.XPInfo?.push({ ItemType: item.uniqueName, XP: 900_000 });
    const progress = rankProgress(profile, sources);
    if (progress?.state !== "progress") throw new Error("no progress");
    return progress.gilds;
  }

  it.each([
    "Shwaak Prism",
    "Cantic Prism",
    "Tombfinger",
    "Sporelacer",
    "Balla",
    "Sepfahn",
    "Plague Kripath",
    "Para Moa",
    "Hec Hound",
    "Vizier Predasite",
    "Sly Vulpaphyla",
  ])("%s has to be gilded", (name) => {
    expect(gilds(name)).toBe(true);
  });

  it.each(["Mote Prism", "Sirocco", "Bad Baby", "Venari", "Carrier", "Akaten", "Smeeta Kavat"])(
    "%s has not",
    (name) => {
      expect(gilds(name)).toBe(false);
    },
  );

  it("warns Cy, not Ordis", () => {
    const [cy, ordis] = [fixture(CY), fixture("profile-ordis")].map((one) =>
      rankProgress(one, sources),
    );
    expect(cy).toMatchObject({ gilds: true });
    expect(ordis).toMatchObject({ gilds: false });
  });
});

describe("rankThreshold", () => {
  it("follows the wiki's table, 2,500 times the rank squared up to 30", () => {
    expect(rankThreshold(9, rules)).toBe(202_500);
    expect(rankThreshold(30, rules)).toBe(2_250_000);
  });

  it("adds 147,500 for each Legendary rank", () => {
    expect(rankThreshold(31, rules)).toBe(2_397_500);
    expect(rankThreshold(HIGHEST_RANK, rules)).toBe(3_135_000);
  });
});

describe("rankProgress", () => {
  it("reads nothing when the profile has no arsenal", () => {
    expect(rankProgress(fixture(NEW_PLAYER), sources)).toBeNull();
  });

  it("puts Cy between Rank 27 and Rank 28", () => {
    const progress = rankProgress(fixture(CY), sources);
    expect(progress?.state).toBe("progress");
    if (progress?.state !== "progress") return;
    expect(progress.next).toBe(28);
    expect(progress.share).toBeGreaterThan(0);
    expect(progress.share).toBeLessThan(1);
    expect(progress.shown.length).toBeLessThanOrEqual(3);
  });

  it("orders the items by the mastery they have left", () => {
    const progress = rankProgress(profileWith(1, { Lex: 12, Boltor: 18 }), sources);
    if (progress?.state !== "progress") throw new Error("no progress");
    expect(progress.shown.map((one) => one.item.name)).toEqual(["Lex", "Boltor"]);
    expect(progress.covers).toBe(false);
  });

  it("names the fewest items that close the gap", () => {
    const progress = rankProgress(profileWith(0, { Lex: 1, Boltor: 1 }), sources);
    if (progress?.state !== "progress") throw new Error("no progress");
    expect(progress.shown.map((one) => one.item.name)).toEqual(["Boltor"]);
    expect(progress.covers).toBe(true);
    expect(progress.rest.map((one) => one.item.name)).toEqual(["Lex"]);
  });

  it("lists every way to the next rank, the most mastery a piece first", () => {
    const progress = rankProgress(profileWith(1, { Lex: 12, Boltor: 18 }), sources);
    if (progress?.state !== "progress") throw new Error("no progress");
    const worths = progress.ways.map((way) => way.worth);
    expect(worths).toEqual([...worths].sort((a, b) => b - a));
    expect(new Set(progress.ways.map((way) => way.kind))).toEqual(
      new Set(["necramech", "warframe", "forty", "weapon", "yours", "intrinsic", "node"]),
    );
    expect(progress.ways[0]).toMatchObject({ kind: "necramech", worth: 8_000 });
    const weapons = progress.ways.find((way) => way.kind === "weapon");
    expect(weapons?.count).toBe(Math.ceil(progress.left / 3_000));
  });

  it("takes a Necramech to rank 40, and counts only the ones never ranked", () => {
    const voidrig = weapon("Voidrig");
    expect(voidrig.maxRank).toBe(40);
    expect(masteryCatalog().get(voidrig.uniqueName)?.maxRank).toBe(40);
    const progress = rankProgress(profileWith(15, { Lex: 12, Voidrig: 40 }), sources);
    if (progress?.state !== "progress") throw new Error("no progress");
    expect(progress.ways[0]).toMatchObject({ kind: "necramech", count: 1, worth: 8_000 });
    expect(progress.ways[0]?.covers).toBe(false);
  });

  it("counts only the Intrinsic ranks a player has left", () => {
    const maxed = {
      ...profileWith(15, { Lex: 12 }),
      PlayerSkills: Object.fromEntries(
        ["PILOTING", "GUNNERY", "TACTICAL", "ENGINEERING", "COMMAND"]
          .concat(["DRIFT_COMBAT", "DRIFT_RIDING", "DRIFT_OPPORTUNITY", "DRIFT_ENDURANCE"])
          .map((tree) => [`LPS_${tree}`, 10]),
      ),
    } as RawProfile;
    const progress = rankProgress(maxed, sources);
    if (progress?.state !== "progress") throw new Error("no progress");
    expect(progress.full).toBe(false);
    expect(progress.ways.some((way) => way.kind === "intrinsic")).toBe(false);
  });

  it("is full once the points reach the next rank", () => {
    const progress = rankProgress(profileWith(0, { Lex: 12, Boltor: 18 }), sources);
    if (progress?.state !== "progress") throw new Error("no progress");
    expect(progress.full).toBe(true);
    expect(progress.share).toBe(1);
    expect(progress.shown).toEqual([]);
  });

  it("shows three and keeps the rest, the most mastery left first", () => {
    const progress = rankProgress(
      profileWith(3, { Lex: 1, Boltor: 1, Paris: 1, Koumei: 26, Braton: 12 }),
      sources,
    );
    if (progress?.state !== "progress") throw new Error("no progress");
    expect(progress.shown).toHaveLength(3);
    expect(progress.rest.map((one) => one.item.name)).toEqual(["Braton", "Koumei"]);
  });

  it("finds nothing to rank when everything is at max rank", () => {
    const progress = rankProgress(profileWith(4, { Lex: 30 }), sources);
    if (progress?.state !== "progress") throw new Error("no progress");
    expect(progress.full).toBe(false);
    expect(progress.shown).toEqual([]);
    expect(progress.covers).toBe(false);
  });

  it("stops at the highest rank there is", () => {
    expect(rankProgress(profileWith(HIGHEST_RANK, { Lex: 30 }), sources)).toEqual({
      state: "highest",
      rank: HIGHEST_RANK,
    });
  });
});
