import { readFileSync } from "node:fs";
import path from "node:path";

import Items from "@wfcd/items";
import { describe, expect, it } from "vitest";

import {
  buildCollectibleCatalog,
  buildGearRecipes,
  COLLECTIBLE_SOURCES,
  GEAR_SOURCES,
} from "@/domain/catalog/collectibles";
import {
  ARSENAL_SOURCES,
  buildArsenalCatalog,
  buildResourceCatalog,
  RESOURCE_SOURCES,
  type RawItem,
} from "@/domain/catalog/items";
import { buildRelicCatalog, RELIC_SOURCES } from "@/domain/catalog/relics";
import { gameUpdates } from "@/domain/catalog/updates";
import { buildPlaceCatalog } from "@/domain/place/catalog";
import { glyphArt, GLYPH_SOURCES } from "@/domain/profile/avatar";
import { readItems, wikiItems, withWikiItems } from "@/infra/catalog/items";

import { gameRules } from "@/infra/wiki/rules";
import { testData, testGraph, testUpdates } from "./helpers";

function fromPackage<T>(category?: readonly string[]): T[] {
  const items = new Items({
    ...(category ? { category: [...category] } : {}),
    ignoreEnemies: true,
  } as ConstructorParameters<typeof Items>[0]) as unknown as RawItem[];
  const wiki = wikiItems();
  const added = (category ?? Object.keys(wiki.items)).flatMap((one) =>
    withWikiItems(one, [], wiki),
  );
  return [...withWikiItems("", items, wiki), ...added].sort(
    (a, b) => a.name.localeCompare(b.name) || a.uniqueName.localeCompare(b.uniqueName),
  ) as unknown as T[];
}

function both<T, R>(category: readonly string[] | undefined, build: (raw: T[]) => R): [R, R] {
  return [build(readItems<T>(category)), build(fromPackage<T>(category))];
}

describe("the items snapshot", () => {
  it("was written from the installed @wfcd/items", () => {
    const root = process.cwd();
    const snapshot = JSON.parse(
      readFileSync(path.join(root, "data", "vendor", "items.json"), "utf8"),
    ) as { version: string };
    const installed = JSON.parse(
      readFileSync(path.join(root, "node_modules", "@wfcd", "items", "package.json"), "utf8"),
    ) as { version: string };
    expect(snapshot.version).toBe(installed.version);
  });

  it("adds from the wiki only what the package lacks, and names what it leaves bare", () => {
    const packaged = new Items({ ignoreEnemies: true } as ConstructorParameters<
      typeof Items
    >[0]) as unknown as RawItem[];
    const ids = new Set(packaged.map((item) => item.uniqueName));
    const names = new Set(packaged.map((item) => item.name.toLowerCase()));
    const { items, names: named } = wikiItems();
    const added = Object.values(items).flat();
    expect(added.length).toBeGreaterThan(0);
    expect(
      added.filter((item) => ids.has(item.uniqueName) || names.has(item.name.toLowerCase())),
    ).toEqual([]);
    const bare = new Set(
      packaged.filter((item) => item.name === "Honoria").map((item) => item.uniqueName),
    );
    expect(Object.keys(named).filter((id) => !bare.has(id))).toEqual([]);
  });

  it("builds the arsenal, the resources and the glyphs as the package does", () => {
    const [arsenal, arsenalThen] = both(ARSENAL_SOURCES, (raw: RawItem[]) =>
      buildArsenalCatalog(raw, gameRules().mastery),
    );
    expect(arsenal).toEqual(arsenalThen);
    const [resources, resourcesThen] = both(RESOURCE_SOURCES, buildResourceCatalog);
    expect(resources).toEqual(resourcesThen);
    const [glyphs, glyphsThen] = both(GLYPH_SOURCES, glyphArt);
    expect(glyphs).toEqual(glyphsThen);
  });

  it("builds the relics, the collectibles and the gear as the package does", () => {
    const data = testData();
    const relicsOf = (raw: Parameters<typeof buildRelicCatalog>[0]) =>
      buildRelicCatalog(raw, data.rewards);
    const [relics, relicsThen] = both(RELIC_SOURCES, relicsOf);
    expect(relics).toEqual(relicsThen);
    const collectiblesOf = (raw: Parameters<typeof buildGearRecipes>[0]) =>
      buildCollectibleCatalog({
        raw,
        arsenal: data.arsenal,
        relics: data.relics,
        regions: data.regions,
        wiki: data.wiki,
        curated: data.curated.items,
      });
    const [collectibles, collectiblesThen] = both(COLLECTIBLE_SOURCES, collectiblesOf);
    expect(collectibles).toEqual(collectiblesThen);
    const [gear, gearThen] = both(GEAR_SOURCES, buildGearRecipes);
    expect(gear).toEqual(gearThen);
  });

  it("builds the places' catalog and the updates as the package does", () => {
    const [places, placesThen] = both(
      undefined,
      (raw: Parameters<typeof buildPlaceCatalog>[0][number][]) =>
        buildPlaceCatalog(raw, gameRules().mastery),
    );
    expect(places).toEqual(placesThen);
    const graph = testGraph();
    const sources = testUpdates();
    const updatesOf = (entries: (typeof sources.entries)[number][]) =>
      gameUpdates(graph, { ...sources, entries });
    const [updates, updatesThen] = both(undefined, updatesOf);
    expect(updates).toEqual(updatesThen);
  });
});
