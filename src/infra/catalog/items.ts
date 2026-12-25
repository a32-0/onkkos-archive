import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

import { glyphArt, GLYPH_SOURCES, type RawGlyph } from "@/domain/profile/avatar";
import { COLLECTIBLE_SOURCES, GEAR_SOURCES, type RawEntry } from "@/domain/catalog/collectibles";
import {
  ARSENAL_SOURCES,
  buildArsenalCatalog,
  buildResourceCatalog,
  RESOURCE_SOURCES,
  type CatalogItem,
  type CatalogResource,
  type RawItem,
} from "@/domain/catalog/items";
import { masteryWeights, type MasteryWeight } from "@/domain/catalog/mastery";
import { RELIC_SOURCES, type RawRelic } from "@/domain/catalog/relics";
import type { Introduced } from "@/domain/catalog/updates";
import { gameRules } from "@/infra/wiki/rules";

interface Snapshot {
  categories: Record<string, RawItem[]>;
}

interface WikiItems {
  names: Record<string, string>;
  items: Record<string, RawItem[]>;
}

let snapshot: Map<string, string> | undefined;
let cached: CatalogItem[] | undefined;
let cachedResources: CatalogResource[] | undefined;
let cachedGlyphs: Map<string, string> | undefined;
let cachedWeights: Map<string, MasteryWeight> | undefined;

function vendorFile<T>(name: string): T {
  return JSON.parse(readFileSync(path.join(process.cwd(), "data", "vendor", name), "utf8")) as T;
}

export function withWikiItems<T extends RawItem>(
  category: string,
  items: readonly T[],
  wiki: WikiItems,
): T[] {
  return [
    ...items.map((item) => ({ ...item, name: wiki.names[item.uniqueName] ?? item.name })),
    ...((wiki.items[category] ?? []) as T[]),
  ];
}

export function wikiItems(): WikiItems {
  return vendorFile<WikiItems>("wiki-items.json");
}

function readSnapshot(): Map<string, string> {
  if (!snapshot) {
    const { categories } = vendorFile<Snapshot>("items.json");
    const wiki = wikiItems();
    snapshot = new Map(
      Object.entries(categories).map(([name, items]) => [
        name,
        JSON.stringify(withWikiItems(name, items, wiki)),
      ]),
    );
  }
  return snapshot;
}

function byName(a: RawItem, b: RawItem): number {
  return a.name.localeCompare(b.name) || a.uniqueName.localeCompare(b.uniqueName);
}

export function readItems<T>(category?: readonly string[]): T[] {
  const categories = readSnapshot();
  const wanted = category ?? [...categories.keys()];
  const items = wanted.flatMap((name) => {
    const text = categories.get(name);
    return text === undefined ? [] : (JSON.parse(text) as RawItem[]);
  });
  return items.sort(byName) as unknown as T[];
}

export function arsenalCatalog(): CatalogItem[] {
  cached ??= buildArsenalCatalog(readItems<RawItem>(ARSENAL_SOURCES), gameRules().mastery);
  return cached;
}

export function masteryCatalog(): ReadonlyMap<string, MasteryWeight> {
  cachedWeights ??= masteryWeights(readItems<RawItem>(), gameRules().mastery);
  return cachedWeights;
}

export function resourceCatalog(): CatalogResource[] {
  cachedResources ??= buildResourceCatalog(readItems<RawItem>(RESOURCE_SOURCES));
  return cachedResources;
}

export function glyphImages(): ReadonlyMap<string, string> {
  cachedGlyphs ??= glyphArt(readItems<RawGlyph>(GLYPH_SOURCES));
  return cachedGlyphs;
}

export function relicEntries(): RawRelic[] {
  return readItems<RawRelic>(RELIC_SOURCES);
}

export function collectibleEntries(): RawEntry[] {
  return readItems<RawEntry>(COLLECTIBLE_SOURCES);
}

export function gearEntries(): RawEntry[] {
  return readItems<RawEntry>(GEAR_SOURCES);
}

export function introducedEntries(): Introduced[] {
  return readItems<Introduced>();
}
