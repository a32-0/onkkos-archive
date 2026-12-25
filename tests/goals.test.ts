import { describe, expect, it } from "vitest";

import { lackingNamed } from "@/domain/catalog/lacking";
import { lackingNecramechs } from "@/domain/catalog/necramechs";
import { placeWithNodesLeft } from "@/domain/graph/steel-path";
import { goalAtPlace, suggestedGoals } from "@/domain/graph/suggest";
import type { SearchInput } from "@/screens/goals/state";
import { gameRules } from "@/infra/wiki/rules";
import {
  goalCards as cardsOf,
  milestoneRows as rowsOf,
  suggestionRows,
} from "@/screens/goals/view";

import { CY, fixture, testData, testGraph } from "./helpers";

const data = testData();
const graph = testGraph();

const { steelPath } = gameRules();
const goalCards = (goals: Parameters<typeof cardsOf>[0]) => cardsOf(goals, steelPath);
const milestoneRows = (goals: Parameters<typeof rowsOf>[0]) => rowsOf(goals, steelPath);

describe("Build a Necramech (BR-54)", () => {
  it("names Voidrig first, then Bonewidow, when the profile shows none", () => {
    const names = lackingNecramechs(data.arsenal, {}).map((item) => item.name);
    expect(names.slice(0, 2)).toEqual(["Voidrig", "Bonewidow"]);
  });

  it("skips a Necramech the profile shows in XPInfo", () => {
    const voidrig = data.arsenal.find((item) => item.name === "Voidrig")!;
    const lacking = lackingNecramechs(data.arsenal, {
      LoadOutInventory: { XPInfo: [{ ItemType: voidrig.uniqueName, XP: 1 }] },
    });
    expect(lacking[0]?.name).toBe("Bonewidow");
  });

  it("reads the veteran's Necramechs from the profile", () => {
    const all = lackingNecramechs(data.arsenal, {}).length;
    expect(lackingNecramechs(data.arsenal, fixture(CY)).length).toBeLessThanOrEqual(all);
  });
});

describe("the goals offered (BR-05)", () => {
  it("puts the goal on the frontier first", () => {
    expect(goalAtPlace(graph, "Mars", "Mars")).toBe("unlock_next_planet");
    expect(suggestedGoals(graph, 20, new Set(), "unlock_next_planet")[0]).toBe(
      "unlock_next_planet",
    );
  });

  it("puts the goal at the focus first when there is no frontier", () => {
    expect(goalAtPlace(graph, null, "Deimos")).toBe("build_necramech");
    expect(suggestedGoals(graph, 2, new Set(), "build_necramech")[0]).toBe("build_necramech");
    expect(goalAtPlace(graph, null, "Venus")).toBeNull();
  });

  it("names the junction on the planet card and drops a card it cannot word", () => {
    const cards = goalCards([
      {
        id: "unlock_next_planet",
        kind: "planet",
        href: "/system?system=origin&place=Mars",
        junction: { from: "Earth", to: "Mars" },
      },
      { id: "unlock_next_planet", kind: "planet", href: "/system", junction: null },
      { id: "build_necramech", kind: "necramech", href: "/item?name=Voidrig", junction: null },
    ]);
    expect(cards.map((card) => [card.title, card.icon])).toEqual([
      ["Unlock the next planet", "flag"],
      ["Build a Necramech", "smart-toy"],
    ]);
    expect(cards[0]?.line).toBe("Clear the Mars Junction, on Earth, to open the next planet.");
  });
});

describe("the Steel Path's figures", () => {
  it("are the ones the card is given", () => {
    const goal = { id: "unlock_steel_path", kind: "mode", href: "/", junction: null } as const;
    expect(cardsOf([goal], { levels: 100, drops: 2 })[0]?.line).toBe(
      "Enemies 100 levels higher, twice the mods and resources, and Steel Essence for Teshin's shop.",
    );
    expect(cardsOf([goal], { levels: 80, drops: 3 })[0]?.line).toContain(
      "80 levels higher, three times the mods",
    );
  });
});

describe("the search rows (BR-53, BR-62)", () => {
  const hit = (
    name: string,
    gap: SearchInput["gap"],
    kind: SearchInput["kind"] = "item",
    score = 1,
  ) =>
    ({
      kind,
      name,
      catalogue: kind === "place" ? "place" : "primary",
      art: null,
      system: kind === "place" ? "origin" : null,
      gap,
      score,
      standing: null,
      vaulted: false,
    }) satisfies SearchInput;

  it("puts what is in reach first and says the gap of the rest", () => {
    const rows = suggestionRows([
      hit("Rubico", { kind: "rank", need: 8, have: 5 }),
      hit("Braton", null),
      hit("Jupiter", { kind: "junction", from: "Earth", to: "Mars" }, "place"),
      hit("Dojo", { kind: "clan" }, "place"),
    ]);
    expect(rows.map((row) => [row.name, row.catalogue])).toEqual([
      ["Braton", "Primary"],
      ["Rubico", "Primary · Needs Mastery Rank 8, you are 5"],
      ["Jupiter", "Place · Clear the Mars Junction, on Earth"],
      ["Dojo", "Place · Join a clan"],
    ]);
  });

  it("opens an item beyond reach on Step by step, and a place on the map", () => {
    const rows = suggestionRows([
      hit("Braton", null),
      hit("Rubico", { kind: "rank", need: 8, have: 5 }),
      hit("Mars", null, "place"),
    ]);
    expect(rows[0]?.href).toBe("/item?name=Braton&from=goal");
    expect(rows[1]).toMatchObject({ href: "/system?system=origin&place=Mars", round: true });
    expect(rows[2]?.href).toBe("/item?name=Rubico&from=goal&view=steps");
  });

  it("keeps a closer name above what is in reach (owner, 2026-10-21)", () => {
    const rows = suggestionRows([
      hit("Ash", { kind: "rank", need: 8, have: 5 }, "item", 4),
      ...Array.from({ length: 9 }, (_, index) => hit(`Crash ${index}`, null)),
    ]);
    expect(rows[0]?.name).toBe("Ash");
  });

  it("keeps eight", () => {
    const many = Array.from({ length: 12 }, (_, index) => hit(`Item ${index}`, null));
    expect(suggestionRows(many)).toHaveLength(8);
  });
});

describe("the progression walls (BR-86)", () => {
  it("gives every suggestion an icon of its own", () => {
    const ids = Object.keys(graph.goals);
    const icons = goalCards(
      ids.map((id) => ({
        id,
        kind: "quest" as const,
        href: "/",
        junction: { from: "Earth", to: "Mars" },
      })),
    ).map((card) => card.icon);
    expect(icons).toHaveLength(ids.length);
    expect(new Set(icons).size).toBe(ids.length);
  });

  it("words and draws each wall's card", () => {
    const cards = goalCards([
      { id: "play_new_war", kind: "quest", href: "/item?name=The+New+War", junction: null },
      {
        id: "unlock_steel_path",
        kind: "mode",
        href: "/item?name=The+Steel+Path&from=goal&view=steps",
        junction: null,
      },
      { id: "play_constellations", kind: "quest", href: "/item?name=Jade+Shadows", junction: null },
      { id: "hunt_kuva_lich", kind: "lich", href: "/item?name=Kuva+Karak", junction: null },
      {
        id: "hunt_archon",
        kind: "mode",
        href: "/item?name=Archon+Hunt&from=goal&view=steps",
        junction: null,
      },
      { id: "build_helminth", kind: "item", href: "/item?name=Helminth+Segment", junction: null },
    ]);
    expect(cards.map((card) => [card.title, card.icon])).toEqual([
      ["Play The New War", "visibility"],
      ["Unlock The Steel Path", "skull"],
      ["Play Jade Shadows: Constellations", "auto-awesome"],
      ["Hunt a Kuva Lich", "target"],
      ["Hunt an Archon", "diamond"],
      ["Build the Helminth", "biotech"],
    ]);
  });

  it("sends The Steel Path to the first place with a node left, past the nodes it does not need", () => {
    const goal = graph.goals["unlock_steel_path"]!;
    const nodes = data.wiki.nodes;
    const earth = nodes.filter((node) => node.planet === "Earth" && node.tag && node.mastery > 0);
    const allEarth = earth.map((node) => ({ Tag: node.tag!, Completes: 1 }));
    expect(placeWithNodesLeft(goal, nodes, {})).toBe("Earth");
    expect(placeWithNodesLeft(goal, nodes, { Missions: allEarth })).toBe("Venus");
    const cleared = nodes
      .filter((node) => node.tag && node.mastery > 0 && !goal.skipNodes.includes(node.tag))
      .map((node) => ({ Tag: node.tag!, Completes: 1 }));
    expect(placeWithNodesLeft(goal, nodes, { Missions: cleared })).toBeNull();
  });

  it("finds the Kuva weapons a player lacks, and counts the ones they own", () => {
    const none = lackingNamed(data.arsenal, {}, "Kuva ");
    expect(none.owned).toEqual([]);
    expect(none.lacking.length).toBeGreaterThan(10);
    const first = none.lacking[0]!;
    const one = lackingNamed(
      data.arsenal,
      { LoadOutInventory: { XPInfo: [{ ItemType: first.uniqueName, XP: 1 }] } },
      "Kuva ",
    );
    expect(one.owned).toEqual([first]);
    expect(one.lacking).not.toContain(first);
  });
});

describe("the milestones reached (BR-86)", () => {
  it("words each done milestone by what it gave, the next planet by its junctions", () => {
    const rows = milestoneRows([
      { id: "unlock_next_planet", kind: "planet", href: "/system", junction: null },
      { id: "play_new_war", kind: "quest", href: "/item?name=The+New+War", junction: null },
    ]);
    expect(rows.map((row) => [row.title, row.line, row.icon])).toEqual([
      ["Unlock the next planet", "Every junction cleared.", "flag"],
      [
        "Play The New War",
        "The Nataruk bow, and the way to Jade Shadows, Veilbreaker and the Zariman.",
        "visibility",
      ],
    ]);
  });
});
