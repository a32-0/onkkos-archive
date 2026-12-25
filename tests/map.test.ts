import { describe, expect, it } from "vitest";

import { MAP } from "@/content/system";
import { NameMap, type Wiki } from "@/domain/catalog/wiki";
import type { CatalogEntry } from "@/domain/place/catalog";
import { hubAcquisition } from "@/domain/place/hubs";
import { masteredPlaces, placeMap, systemStandings } from "@/domain/place/map";
import { readReach } from "@/domain/place/reach";
import { allPlaces } from "@/domain/catalog/places";
import { bestPlaces, itemLine } from "@/domain/catalog/whats-new";
import { startHere } from "@/domain/place/start-here";
import { itemRanks } from "@/domain/place/state";
import type { RawProfile } from "@/domain/types/profile";
import { loadSystems, placeCatalog, placeIndex } from "@/infra/place/load";
import { nextLens, shownIn, shownUnder } from "@/screens/map/lens";
import type { Lens, MapView, PlaceListSystem } from "@/screens/map/state";
import { sectionsFor } from "@/screens/map/place-search";
import { mapView } from "@/screens/map/view";

import { fixture, testData, testGraph } from "./helpers";

const graph = testGraph();
const data = testData();
const { systems, entrances } = loadSystems();
const index = placeIndex();
const masteryOf = new Map(data.arsenal.map((item) => [item.name, item.masteryReq]));

function viewOf(
  profile: RawProfile,
  system: string,
  place: string,
  since: string,
  real = false,
): MapView {
  const entry = systems.find((one) => one.id === system)!;
  const ranks = itemRanks(profile, placeCatalog().entries);
  const reach = readReach(graph, profile);
  const standings = systemStandings(systems, index, ranks, reach, since);
  return mapView({
    map: placeMap({
      system: entry,
      place,
      view: index.get(place) ?? null,
      ranks,
      reach,
      since,
      lineOf: real
        ? (name) =>
            itemLine(
              {
                data,
                places: new Set(allPlaces(graph).map((one) => one.name)),
                bestPlaces: bestPlaces(index),
                reach,
                now: Date.UTC(2026, 9, 16),
              },
              name,
            )
        : () => ({ reading: ["Somewhere"], where: [] }),
      masteryReqOf: (name) => masteryOf.get(name) ?? 0,
    }),
    standings,
    everyPlace: masteredPlaces(standings),
    start: startHere(graph, profile, systems, index, ranks),
    icons: {},
    orbs: {},
    entrances,
  });
}

const rowsOf = (one: PlaceListSystem) => one.sections.flatMap((section) => section.rows);
const tilesOf = (view: MapView) => view.sections.flatMap((s) => s.groups.flatMap((g) => g.tiles));
const shown = (view: MapView, lens: Lens) => tilesOf(view).filter((tile) => shownUnder(tile, lens));

describe("the lens (BR-45)", () => {
  it("always has one lens chosen, To get by default", () => {
    expect(nextLens("left", "mastered")).toBe("mastered");
    expect(nextLens("mastered", "new")).toBe("new");
    expect(nextLens("new", "new")).toBe("new");
    expect(nextLens("new", "left")).toBe("left");
    expect(nextLens("mastered", "other")).toBe("mastered");
  });

  const cy = fixture("profile-cy");
  const view = viewOf(cy, "origin", "Earth", "2025-08");

  it("shows what is left by default, and only the mastered or the new under a lens", () => {
    expect(shown(view, "left").every((tile) => !tile.mastered)).toBe(true);
    expect(shown(view, "mastered").length).toBeGreaterThan(0);
    expect(shown(view, "mastered").every((tile) => tile.mastered)).toBe(true);
    expect(shown(view, "new").every((tile) => tile.fresh)).toBe(true);
  });

  it("reads a drop at this place as runs and rotation, and names its node", () => {
    const drop = tilesOf(view).find((tile) => /^~\d+ Runs?/.test(tile.reading));
    expect(drop?.place).toMatch(/\S · \S/);
  });

  it("calls new what came out from the month on", () => {
    const fresh = (since: string) =>
      systems
        .filter((one) => one.released)
        .flatMap((one) => one.places.map((place) => viewOf(cy, one.id, place, since)))
        .flatMap(tilesOf)
        .filter((tile) => tile.fresh).length;
    expect(fresh("2026-12")).toBeGreaterThan(0);
    expect(fresh("2025-08")).toBeGreaterThan(fresh("2026-12"));
  });

  it("gives each category a key its page is found by", () => {
    const keys = view.sections.flatMap((s) => s.groups.map((g) => g.key));
    expect(keys).toContain("warframes");
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("puts the Arsenal before the Collection, each group once", () => {
    expect(view.sections.map((section) => section.id)).toEqual(["arsenal", "collection"]);
    const ids = view.sections.flatMap((s) => s.groups.map((g) => g.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("reach on the map (BR-59 to BR-62)", () => {
  const ordis = fixture("profile-ordis");

  it("holds back what Mastery Rank 2 cannot reach and counts it by rank alone", () => {
    const groups = systems
      .find((one) => one.id === "origin")!
      .places.flatMap((place) => viewOf(ordis, "origin", place, "2026-12").sections)
      .flatMap((section) => section.groups);
    const held = groups.find((group) => group.more.left !== null);
    expect(held?.more.left?.line).toMatch(
      /^(It needs|They need) Mastery Rank \d+ or higher\. You are Mastery Rank 2\.$/,
    );
    expect(held?.tiles.some((tile) => tile.beyond)).toBe(true);
    for (const tile of held?.tiles.filter((one) => shownUnder(one, "left")) ?? []) {
      expect(tile.beyond).toBe(false);
    }
  });

  it("lists the places up to the frontier, then what is beyond, and finds the rest by search", () => {
    const view = viewOf(ordis, "origin", "Earth", "2026-12");
    const origin = view.places.find((one) => one.id === "origin")!;
    const listed = rowsOf(origin).filter((row) => row.listed);
    expect(listed.length).toBeGreaterThan(0);
    expect(listed.length).toBeLessThan(rowsOf(origin).length);
    expect(origin.more?.title).toMatch(/^\d+ more out of reach$/);
    expect(origin.more?.line).toMatch(
      /^Clear the junctions and join a clan\. Next: the .+ Junction, on .+\.$/,
    );
    const beyond = rowsOf(origin).find((row) => !row.listed && row.gap?.startsWith("Clear the"));
    expect(beyond?.gap).toMatch(/^Clear the .+ Junction, on .+, to reach it\.$/);
  });

  it("shows a place beyond reach whole when it is opened, and keeps it listed", () => {
    const view = viewOf(ordis, "origin", "Earth", "2026-12");
    const far = rowsOf(view.places[0]!).find((row) => !row.listed)!;
    const opened = viewOf(ordis, "origin", far.name, "2026-12");
    expect(tilesOf(opened).every((tile) => !tile.beyond)).toBe(true);
    const row = rowsOf(opened.places[0]!).find((one) => one.name === far.name);
    expect(row?.listed && row.onView).toBe(true);
  });

  it("offers Tau once it is in reach, or while one of its places is on view", () => {
    const tau = (view: MapView) => view.places.find((one) => one.id === "tau")?.listed;
    expect(tau(viewOf(ordis, "origin", "Earth", "2026-12"))).toBe(false);
    expect(tau(viewOf(ordis, "tau", "Fornax", "2026-12"))).toBe(true);
    expect(tau(viewOf(fixture("profile-cy"), "origin", "Earth", "2026-12"))).toBe(true);
  });

  it("shows every place, system and item, with nothing counted away, to a profile it cannot place", () => {
    const view = viewOf({}, "origin", "Earth", "2026-12");
    const origin = view.places.find((one) => one.id === "origin")!;
    expect(rowsOf(origin).every((row) => row.listed && row.gap === undefined)).toBe(true);
    expect(origin.more).toBeNull();
    expect(view.places.every((one) => one.listed)).toBe(true);
    expect(tilesOf(view).every((tile) => !tile.beyond)).toBe(true);
  });
});

describe("a lens with nothing to show", () => {
  it("leaves a category empty, and names the place in its empty state", () => {
    const view = viewOf(fixture("profile-new-player"), "origin", "Earth", "2026-12");
    const groups = view.sections.flatMap((section) => section.groups);
    expect(groups.every((group) => shownIn(group, "mastered").tiles.length === 0)).toBe(true);
    expect(view.empty.mastered.title).toBe("Nothing mastered on Earth yet");
    expect(groups.some((group) => shownIn(group, "left").tiles.length > 0)).toBe(true);
  });
});

describe("the place list (BR-47)", () => {
  const view = viewOf(fixture("profile-cy"), "origin", "Earth", "2026-12");
  const names = (query: string, chosen = "origin") =>
    sectionsFor(view.places, chosen, query).map((section) => [
      section.title,
      section.rows.map((row) => row.name),
    ]);

  it("lists Origin under two headings, and Tau under none", () => {
    const origin = sectionsFor(view.places, "origin", "");
    expect(origin.map((section) => [section.title, section.rows.length])).toEqual([
      ["Origin System", 24],
      ["Empyrean Proxima", 7],
    ]);
    expect(names("", "tau")).toEqual([[null, ["Fornax", "Perita", "Natahgasa"]]]);
  });

  it("needs no heading while only one section has a place in reach", () => {
    const start = viewOf(fixture("profile-ordis"), "origin", "Earth", "2026-12");
    const sections = sectionsFor(start.places, "origin", "");
    expect(sections.map((section) => section.title)).toEqual([null]);
  });

  it("searches both systems whichever is chosen, each hit under its own", () => {
    const both = [
      ["Origin", ["Kuva Fortress"]],
      ["Tau", ["Fornax"]],
    ];
    expect(names("for")).toEqual(both);
    expect(names(" FOR ", "tau")).toEqual(both);
    expect(names("zzz")).toEqual([]);
  });

  it("finds every place its search field suggests", () => {
    for (const place of ["Earth", "Fornax", "Höllvania"]) {
      expect(MAP.search).toContain(place);
      expect(names(place).flatMap(([, rows]) => rows)).toContain(place);
    }
  });

  it("says where Höllvania is entered from, and nothing on any other", () => {
    const noted = view.places.flatMap(rowsOf).filter((row) => row.note);
    expect(noted.map((row) => [row.name, row.note])).toEqual([["Höllvania", "From the Pom-2 PC"]]);
  });
});

describe("Start here (BR-44)", () => {
  it("sits on exactly one place", () => {
    const view = viewOf(fixture("profile-ordis"), "origin", "Earth", "2026-12");
    const marked = view.places.flatMap(rowsOf).filter((row) => row.startHere);
    expect(marked).toHaveLength(1);
  });
});

describe("the place overview", () => {
  it("counts what is still to master here by kind, in reach, and nothing once mastered", () => {
    const view = viewOf(fixture("profile-cy"), "origin", "Earth", "2026-12");
    const arsenal = view.sections.find((section) => section.id === "arsenal")?.groups ?? [];
    const expected = arsenal
      .map((group) => ({
        name: group.name,
        count: group.tiles.filter((tile) => tile.left && !tile.beyond).length,
      }))
      .filter((kind) => kind.count > 0);
    expect(view.overview.left?.kinds.map(({ name, count }) => ({ name, count }))).toEqual(expected);
    expect(view.overview.left?.caption).toBe("Still to master here");
    expect(
      viewOf(fixture("profile-cy"), "origin", "Phobos", "2026-12").overview.left,
    ).toBeUndefined();
  });

  it("says there is nothing to master on a place with no Arsenal item, with no ring", () => {
    for (const place of ["Void", "Perita"]) {
      const system = place === "Void" ? "origin" : "tau";
      const view = viewOf(fixture("profile-cy"), system, place, "2026-12");
      expect(view.sections.map((section) => section.id)).not.toContain("arsenal");
      expect(view.overview.nothing).toEqual({
        title: "Nothing to master here",
        line: `No Arsenal item comes from ${place}.`,
      });
      expect(view.overview.left).toBeUndefined();
    }
    expect(viewOf(fixture("profile-cy"), "origin", "Earth", "2026-12").overview.nothing).toBe(
      undefined,
    );
  });

  it("counts the items mastered", () => {
    const view = viewOf(fixture("profile-cy"), "origin", "Earth", "2026-12");
    expect(view.overview.done).toBeLessThanOrEqual(view.overview.readable);
    expect(view.overview.count).toMatch(/^\d+\/\d+$/);
  });
});

describe("the Collection groups with a place (owner, 2026-10-16)", () => {
  it("files the Incarnons at Duviri and the Honoria at the hubs that hand them out", () => {
    const groups = (place: string) => new Set(index.get(place)?.items.map((item) => item.group));
    expect(groups("Duviri").has("incarnons")).toBe(true);
    expect(groups("Deimos").has("honoria")).toBe(true);
    expect(groups("Uranus Proxima").has("honoria")).toBe(true);
    expect(groups("Fornax").has("honoria")).toBe(true);
    expect(groups("Perita").has("honoria")).toBe(true);
    expect(groups("Perita").has("ephemera")).toBe(true);
  });

  it("gives each hub tile its hub, and a reading where the source has one", () => {
    const cy = fixture("profile-cy");
    const unpriced = new Set([
      "The Power Of Harrow Compels Thee",
      "Mountain Soul",
      "Scholar of Secrets",
      "Staffbearer",
      "Storm Archer",
      "Swordmaster",
    ]);
    for (const [system, place, group] of [
      ["origin", "Duviri", "map-incarnons"],
      ["origin", "Uranus Proxima", "map-honoria"],
      ["origin", "Deimos", "map-honoria"],
      ["origin", "Venus", "map-ephemera"],
    ] as const) {
      const tiles = viewOf(cy, system, place, "2026-12", true)
        .sections.flatMap((section) => section.groups)
        .find((one) => one.id === group)!.tiles;
      expect(tiles.length, place).toBeGreaterThan(0);
      for (const tile of tiles) {
        expect(tile.reading === "", tile.name).toBe(unpriced.has(tile.name));
        expect(tile.place, tile.name).not.toBe("");
        expect(`${tile.reading} ${tile.place}`).not.toMatch(/\[object|undefined|null/);
      }
    }
  });

  it("files only what a source places on a hub of the map", () => {
    const entry = (name: string, group: CatalogEntry["group"]) => ({ name, group }) as CatalogEntry;
    const entries = new Map([
      ["Braton Incarnon Genesis", entry("Braton Incarnon Genesis", "incarnons")],
      ["Hunhow Honoria", entry("Hunhow Honoria", "honoria")],
      ["Priced Honoria", entry("Priced Honoria", "honoria")],
      ["Told Honoria", entry("Told Honoria", "honoria")],
      ["Event Ephemera", entry("Event Ephemera", "ephemera")],
      ["Rizoma Ephemera", entry("Rizoma Ephemera", "ephemera")],
    ]);
    const wiki = {
      incarnons: new NameMap([["Braton Incarnon Genesis", {}]]),
      honorias: new NameMap([
        ["Hunhow Honoria", { tags: ["Hunhow"], description: null }],
        ["Priced Honoria", { tags: [], description: null }],
        ["Told Honoria", { tags: [], description: "Purchased from Vyathan at Rank 5 for 5000." }],
      ]),
      honoriaTags: new NameMap([["Hunhow", { place: "Pontis Tower" }]]),
      vendors: [
        { name: "Nightcap", offers: [{ item: "Rizoma Ephemera" }] },
        { name: "Helamek", place: "Fornax", offers: [{ item: "Priced Honoria" }] },
        { name: "Vyathan", place: "Fornax", offers: [] },
        { name: "Star Days", offers: [{ item: "Event Ephemera" }] },
      ],
    } as unknown as Pick<Wiki, "incarnons" | "honorias" | "honoriaTags" | "vendors">;
    const rows = hubAcquisition(entries, wiki, {
      "The Circuit": "Duviri",
      "Pontis Tower": "Uranus Proxima",
      Nightcap: "Venus",
    });
    expect(rows.map((row) => [row.item, row.place])).toEqual([
      ["Braton Incarnon Genesis", "Duviri"],
      ["Hunhow Honoria", "Uranus Proxima"],
      ["Priced Honoria", "Fornax"],
      ["Told Honoria", "Fornax"],
      ["Rizoma Ephemera", "Venus"],
    ]);
  });
});

describe("each place's sphere", () => {
  it("has a colour for every place of every system", () => {
    const { colors } = loadSystems();
    for (const place of systems.flatMap((system) => system.places)) {
      expect(colors[place], place).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("names the place it is about, and counts items alone", () => {
    const view = viewOf(fixture("profile-cy"), "origin", "Earth", "2026-12");
    expect(view.place).toBe("Earth");
    expect(view.systemName).toBe("Origin");
    expect(Object.keys(view.overview)).not.toContain("nodes");
  });

  it("says the rank of an item short of its maximum before its place", () => {
    const view = viewOf(fixture("profile-cy"), "origin", "Earth", "2026-12");
    for (const tile of tilesOf(view).filter((one) => one.place.startsWith("Rank "))) {
      expect(tile.place).toMatch(/^Rank \d+\/\d+( · .+)?$/);
    }
  });
});

describe("names inside their group", () => {
  it("drop the word the group already says", async () => {
    const { shortName } = await import("@/content/names");
    expect(shortName("Hunhow Honoria", "honoria")).toBe("Hunhow");
    expect(shortName("Rizoma Ephemera", "ephemera")).toBe("Rizoma");
    expect(shortName("Braton Incarnon Genesis", "incarnons")).toBe("Braton");
    expect(shortName("Axi A21 Intact", "relics")).toBe("Axi A21");
    expect(shortName("Honoria", "honoria")).toBe("Honoria");
    expect(shortName("Excalibur Prime", "warframes")).toBe("Excalibur Prime");
  });
});

describe("a relic on the Star Chart", () => {
  it("opens its own page, named as the catalog names it", () => {
    for (const place of ["Earth", "Mars"]) {
      const relics = viewOf(fixture("profile-cy"), "origin", place, "2026-12")
        .sections.flatMap((section) => section.groups)
        .filter((group) => group.key === "relics")
        .flatMap((group) => group.tiles);
      expect(relics.length).toBeGreaterThan(0);
      for (const tile of relics) {
        const name = new URL(tile.href, "http://app").searchParams.get("name") ?? "";
        expect(data.relics.has(name), name).toBe(true);
      }
    }
  });
});

describe("every place mastered", () => {
  const cy = fixture("profile-cy");
  const all: RawProfile = {
    ...cy,
    LoadOutInventory: {
      ...cy.LoadOutInventory,
      XPInfo: [...placeCatalog().entries.values()]
        .filter((entry) => entry.masterable)
        .map((entry) => ({ ItemType: entry.uniqueName, XP: 100_000_000 })),
    },
  };

  it("says so under the ring of any place, with no chips", () => {
    for (const place of ["Earth", "Venus", "Void"]) {
      const view = viewOf(all, "origin", place, "2026-12");
      expect(view.overview.nothing).toBeUndefined();
      expect(view.overview.label).toBe("Every place mastered");
      expect(view.overview.count).toMatch(/^(\d+)\/\1$/);
      expect(view.overview.left).toBeUndefined();
    }
  });

  it("counts the places that hold an item, and tags every one of them", () => {
    const view = viewOf(all, "origin", "Earth", "2026-12");
    const held = systems
      .filter((one) => one.released)
      .flatMap((one) => one.places)
      .filter((place) => (index.get(place)?.items ?? []).some((item) => item.masterable));
    expect(view.overview.count).toBe(`${held.length}/${held.length}`);
    const tagged = view.places.flatMap(rowsOf).filter((row) => row.mastered);
    expect(tagged).toHaveLength(held.length);
  });

  it("keeps the place's own count while one item anywhere is left", () => {
    const xp = all.LoadOutInventory?.XPInfo ?? [];
    const earth = new Set((index.get("Earth")?.items ?? []).map((item) => item.uniqueName));
    const elsewhere = [...index.entries()]
      .filter(([place]) => place !== "Earth")
      .flatMap(([, view]) => view.items)
      .find((item) => item.masterable && !earth.has(item.uniqueName));
    const short: RawProfile = {
      ...all,
      LoadOutInventory: {
        ...all.LoadOutInventory,
        XPInfo: xp.filter((one) => one.ItemType !== elsewhere?.uniqueName),
      },
    };
    const view = viewOf(short, "origin", "Earth", "2026-12");
    expect(view.overview.label).toBe("Items mastered");
    expect(view.overview.done).toBe(view.overview.readable);
  });
});
