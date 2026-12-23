import { describe, expect, it } from "vitest";

import type { BriefLine } from "@/domain/catalog/summary";
import type { ItemState } from "@/domain/place/state";
import { titled } from "@/screens/summary/lines";
import type { ItemFacts } from "@/screens/item/state";
import { heroState, initialView, itemPage } from "@/screens/item/view";

function facts(over: Partial<ItemFacts> = {}): ItemFacts {
  return {
    name: "Dante",
    type: "Warframe",
    description: null,
    wikiUrl: null,
    group: "warframes",
    collectible: false,
    quest: false,
    mode: false,
    art: "dante.png",
    blueprint: "blueprint.png",
    prime: false,
    state: { kind: "ranked", rank: 2, max: 30 },
    blocks: [
      {
        id: "blueprints",
        title: { say: "sectionBlueprints" },
        lines: [
          {
            id: "part:Neuroptics",
            title: { say: "partTitle", part: "Neuroptics", count: 1 },
            route: null,
            reading: [
              { say: "oddsBrief", runs: 20, rotation: "C", stage: null, chance: 5, unit: "run" },
            ],
            where: ["Armatus", "Disruption"],
            detail: [],
            imageUrl: "helmet.png",
            place: null,
            thing: null,
            optional: false,
            more: 0,
          },
        ],
      },
      {
        id: "components",
        title: { say: "sectionComponents" },
        lines: [
          {
            id: "resource:Nano Spores",
            title: { say: "resourceTitle", name: "Nano Spores", count: 2600 },
            route: null,
            reading: [],
            where: [],
            detail: [],
            imageUrl: "spores.png",
            place: null,
            thing: "Nano Spores",
            optional: false,
            more: 0,
          },
          {
            id: "credits",
            title: { say: "creditsTitle", credits: 25000 },
            route: null,
            reading: [],
            where: [],
            detail: [{ say: "creditsDetail" }],
            imageUrl: null,
            place: null,
            thing: null,
            optional: false,
            more: 0,
          },
        ],
      },
    ],
    syndicates: new Set(["New Loka"]),
    lines: {
      "Nano Spores": {
        reading: [
          { say: "oddsBrief", runs: 4, rotation: null, stage: null, chance: 25, unit: "run" },
        ],
        where: ["Deimos", "Exterminate"],
      },
    },
    place: { system: "origin", systemName: "Origin", place: "Deimos", orb: "#a33" },
    beyond: false,
    steps: { sections: [], lock: null },
    builtInto: [],
    mod: null,
    ...over,
  };
}

describe("the view an item opens on (spec 09, BR-62)", () => {
  it("opens on Summary, and on Step by step when the item is beyond reach", () => {
    expect(initialView(null, false)).toBe("summary");
    expect(initialView(null, true)).toBe("steps");
  });

  it("keeps the view a link asks for", () => {
    expect(initialView("summary", true)).toBe("summary");
    expect(initialView("steps", false)).toBe("steps");
    expect(initialView("tiles", true)).toBe("steps");
  });
});

describe("the hero's state (BR-17, BR-52)", () => {
  const of = (state: ItemState, over: Partial<ItemFacts> = {}) =>
    heroState(facts({ state, ...over }));

  it("draws Rank and Mastered with their badge", () => {
    expect(of({ kind: "ranked", rank: 2, max: 30 })).toEqual({ kind: "rank", label: "Rank 2/30" });
    expect(of({ kind: "done" })).toEqual({ kind: "mastered", label: "Mastered" });
  });

  it("draws Not obtained grey, gold for a Prime, and no state it cannot read", () => {
    expect(of({ kind: "absent" })).toEqual({ kind: "absent" });
    expect(of({ kind: "absent" }, { prime: true })).toEqual({ kind: "prime" });
    expect(of({ kind: "unknown" })).toEqual({ kind: "none" });
  });

  it("gives a collectible no state", () => {
    expect(of({ kind: "done" }, { collectible: true })).toEqual({ kind: "none" });
  });
});

describe("where each part comes from, on the Overview (BR-55, BR-90)", () => {
  const source = (relic: string, vaulted: boolean, part: string): BriefLine => ({
    id: relic,
    title: { say: "openRelicTitle", relic, vaulted },
    route: null,
    reading: [],
    where: [],
    detail: [],
    imageUrl: null,
    place: null,
    thing: null,
    optional: false,
    more: 0,
    gives: [{ say: "partTitle", part, count: 1 }],
  });
  const routesOf = (lines: BriefLine[]) =>
    itemPage(
      facts({ blocks: [{ id: "how", title: { say: "sectionHowToGet" }, lines }] }),
      "resume",
      null,
    ).sections[0]?.routes?.map(({ icon, title, line }) => ({ icon, title, line }));

  it("names the part each source gives when there are several", () => {
    expect(
      routesOf([source("Axi A1 Relic", false, "Chassis"), source("Neo B2 Relic", true, "Systems")]),
    ).toEqual([
      { icon: "hexagon", title: "Axi A1 Relic", line: "Chassis" },
      { icon: "event-busy", title: "Neo B2 Relic", line: "Systems · Vaulted" },
    ]);
  });

  it("names no part when one source gives them all", () => {
    expect(routesOf([source("Axi A1 Relic", false, "Chassis")])).toEqual([
      { icon: "hexagon", title: "Axi A1 Relic", line: "" },
    ]);
  });
});

describe("the item's page (spec 09)", () => {
  it("titles the top bar with the catalogue and the hero with its kicker", () => {
    const page = itemPage(facts(), "navigation", null);
    expect(page.title).toBe("Warframes");
    expect(page.kicker).toBe("Warframe");
    expect(page.tab).toBe("navigation");
    expect(page.back).toBe("/system");
  });

  it("names the place the item comes from and opens the map on it (BR-51)", () => {
    expect(itemPage(facts(), "resume", null).crumb).toEqual({
      href: "/system?system=origin&place=Deimos",
      place: "Origin > Deimos",
      orb: "#a33",
    });
    expect(itemPage(facts({ place: null }), "resume", null).crumb).toBeNull();
  });

  it("names blueprints and components, and opens Step by step at the part", () => {
    const [blueprints, components] = itemPage(facts(), "resume", null).sections;
    expect(blueprints?.title).toBe("Blueprints");
    expect(blueprints?.rows[0]).toEqual({
      key: "part:Neuroptics",
      name: "Neuroptics",
      reading: "~20 Runs · Rotation C",
      place: "Armatus · Disruption",
      art: "helmet.png",
      blueprint: "blueprint.png",
      href: "/item?name=Dante&from=resume&view=steps#part-neuroptics",
    });
    expect(components?.title).toBe("Components");
    expect(components?.rows.map((row) => row.name)).toEqual([
      "Nano Spores ×2,600",
      "25,000 Credits",
    ]);
  });

  it("opens a component's own page with its own line, and nothing for credits (BR-30)", () => {
    const [, components] = itemPage(facts(), "resume", null).sections;
    const [spores, credits] = components?.rows ?? [];
    expect(spores?.href).toBe("/item?name=Nano+Spores&from=resume");
    expect(spores?.reading).toBe("~4 Runs");
    expect(spores?.place).toBe("Deimos · Exterminate");
    expect(credits?.href).toBeUndefined();
    expect(credits?.place).toBe("Every mission pays them; The Index, on Neptune, pays the most.");
  });

  it("closes what the item is with a link to its wiki page", () => {
    const page = itemPage(
      facts({ description: "Seeker of knowledge.", wikiUrl: "https://wiki.warframe.com/w/Dante" }),
      null,
      null,
    );
    expect(page.description).toBe("Seeker of knowledge.");
    expect(page.wiki).toEqual({ href: "https://wiki.warframe.com/w/Dante", label: "Wiki " });
    expect(
      itemPage(facts({ wikiUrl: "https://wiki.warframe.com/w/Dante" }), null, null).wiki,
    ).toBeNull();
  });

  it("speaks only for an item the player has (BR-64)", () => {
    expect(itemPage(facts(), null, null).owned).toBe(true);
    expect(itemPage(facts({ state: { kind: "absent" } }), null, null).owned).toBe(false);
  });

  it("draws How to get as icons, never art (BR-90)", () => {
    const start: BriefLine = {
      id: "start:Octavia's Anthem",
      title: { say: "questStartTitle", quest: "Octavia's Anthem" },
      route: null,
      reading: [],
      where: [],
      detail: [],
      imageUrl: null,
      place: null,
      thing: null,
      optional: false,
      more: 0,
    };
    const quest = facts({
      quest: true,
      art: "anthem.png",
      blocks: [{ id: "how", title: { say: "sectionHowToGet" }, lines: [start] }],
    });
    const [how] = itemPage(quest, "goal", null).sections;
    expect(how?.rows).toEqual([]);
    expect(how?.routes?.[0]).toMatchObject({
      icon: "auto-stories",
      title: "Start Octavia's Anthem",
    });
  });

  it("names the planet first, then what to play there, on its own icon (BR-90)", () => {
    const region: BriefLine = {
      id: "region:Mercury",
      title: { say: "anyMissionTitle", place: "Mercury" },
      route: null,
      reading: ["Mercury"],
      where: [],
      detail: [],
      imageUrl: null,
      place: "Mercury",
      thing: null,
      optional: false,
      more: 0,
    };
    const ferrite = facts({
      collectible: true,
      art: "ferrite.png",
      blocks: [{ id: "how", title: { say: "sectionHowToGet" }, lines: [region] }],
    });
    const [route] = itemPage(ferrite, "goal", null).sections[0]?.routes ?? [];
    expect(route).toMatchObject({
      icon: "public",
      title: "Mercury",
      line: "Any mission",
      odds: "",
      rotation: "",
    });
  });

  it("keeps the view in the link it writes", () => {
    const page = itemPage(facts({ beyond: true }), "goal", null);
    expect(page.view).toBe("steps");
    expect(page.hrefs.summary).toBe("/item?name=Dante&from=goal&view=summary");
  });
});

describe("the titles every row may carry", () => {
  it("names a part bare and counts it only when there are more", () => {
    expect(titled({ say: "partSection", part: "Blueprint", count: 1 })).toBe("Blueprint");
    expect(titled({ say: "partTitle", part: "Chassis", count: 2 })).toBe("Chassis ×2");
  });

  it("says nothing for a phrase that is not a title", () => {
    expect(titled({ say: "partsUnknown" })).toBe("");
  });
});

describe("a mod's Overview (BR-87)", () => {
  it("frames the mod's art in its rarity and words each stat", () => {
    const page = itemPage(
      facts({
        name: "Point Strike",
        group: null,
        collectible: true,
        art: "point-strike.png",
        mod: {
          rarity: "common",
          category: "Primary",
          effects: [
            {
              family: "critical",
              outcome: "More critical hits",
              amount: "+150%",
              stat: "Critical Chance",
              example: {
                before: { value: "20%", share: 0.4 },
                after: { value: "50%", share: 1 },
                line: "A weapon with 20% critical chance gets 50%.",
              },
              note: null,
              pairs: [],
            },
          ],
        },
      }),
      "goal",
      null,
    );
    expect(page.kicker).toBe("Mod Primary");
    expect(page.mod?.overview).toEqual({
      art: "point-strike.png",
      name: "Point Strike",
      rarity: "common",
    });
    const [effect] = page.mod?.effects ?? [];
    expect(effect?.example?.before.label).toBe("Without");
    expect(effect?.example?.after.label).toBe("With it");
    expect(effect?.pairs).toBeNull();
  });
});
