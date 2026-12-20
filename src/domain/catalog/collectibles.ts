import { routesFor } from "@/domain/catalog/acquisition";
import type { CatalogDrop, CatalogItem } from "@/domain/catalog/items";
import type { Relic, RelicReward } from "@/domain/catalog/relics";
import { NameMap, type Wiki, type WikiHonoria } from "@/domain/catalog/wiki";
import { proximaPlace } from "@/domain/place/proxima";
import type { PlaceRewards, RegionResources } from "@/domain/place/schema";
import { wikiFileUrl, wikiUrl } from "@/domain/wiki-links";

export type CollectibleGroup = "mods" | "arcanes" | "relics" | "resources" | "other";

type CollectibleFamily = "honoria" | "incarnon" | "ephemera";

interface CollectibleOffer {
  vendor: string;
  place: string | null;
  count: number;
  link: string;
  currency: string | null;
  cost: number | null;
  rank: string | null;
  quest: string | null;
  event: boolean;
  blueprint: boolean;
}

export interface Collectible {
  name: string;
  uniqueName: string;
  group: CollectibleGroup;
  kind: string;
  family: CollectibleFamily | null;
  imageUrl: string | null;
  wikiUrl: string | null;
  drops: CatalogDrop[];
  regions: string[];
  relic: Relic | null;
  offers: CollectibleOffer[];
  honoria: WikiHonoria | null;
  incarnon: boolean;
  recipe: CollectibleRecipe | null;
  source: string | null;
  releaseDate: string | null;
}

export interface CollectibleRecipe {
  credits: number | null;
  ingredients: { name: string; count: number }[];
}

export interface RawEntry {
  uniqueName?: string;
  name?: string;
  type?: string;
  category?: string;
  imageName?: string;
  wikiImage?: string;
  wikiaUrl?: string;
  releaseDate?: string;
  drops?: { location?: string; type?: string; chance?: number; rarity?: string }[];
  buildPrice?: number;
  components?: { name?: string; itemCount?: number }[];
}

const ICON_BASE = "https://cdn.warframestat.us/img";
const PLACEHOLDER_ART = "GenericComponent.png";

const CATEGORIES: Record<string, CollectibleGroup> = {
  Mods: "mods",
  Arcanes: "arcanes",
  Resources: "resources",
  Misc: "other",
  Gear: "other",
  Fish: "other",
  Skins: "other",
  Railjack: "other",
  Honoria: "other",
};

const TYPED_SOURCES = ["Melee", "Pets", "SentinelWeapons"];
const TYPED = new Set(["Companion Weapon", "Pet Parts", "Pet Resource", "Zaw Component"]);

export const COLLECTIBLE_SOURCES = [...Object.keys(CATEGORIES), ...TYPED_SOURCES];

export const GEAR_SOURCES = ["Misc", "Gear", "Resources"];

const RESOURCE_TYPES = new Set(["Resource", "Gem", "Plant"]);
const RESOURCE_PATH = /\/Types\/Items\/MiscItems\//;
const RESOURCE_KIND = "Resource";
const TAG = /^<[^>]+>\s*/;
const INNER_NAMES: Readonly<Record<string, string>> = {
  Legendarymodfuser: "Legendary Core",
  "VOID RELIC SEGMENT": "Void Relic Segment",
};
const INNER_ART: Readonly<Record<string, string>> = { "Legendary Core": "LegendaryCore.png" };
const SYSTEM_REGION = /^\w+ \(([^()]+)\)$/;
const INCARNON = / Incarnon Genesis$/;
const FAMILIES: { pattern: RegExp; family: CollectibleFamily }[] = [
  { pattern: / Honoria$/, family: "honoria" },
  { pattern: INCARNON, family: "incarnon" },
  { pattern: / Ephemera$/, family: "ephemera" },
];
const COSMETIC_CATEGORIES = new Set(["Skins", "Sigils", "Glyphs"]);
const COSMETIC_TYPES = new Set(["Captura", "Simulacrum"]);
const COSMETIC_PATH = /\/Types\/Items\/SongItems\//;
const COSMETIC_NAME = / Skin$/;
const MODS = "Mods";
const FOCUS_NODE = "Focus Way";
const STANDING_ONLY = new Set(["Medallion", "Conservation Tag"]);
const GEAR = "Gear";
const PLAYED_CATEGORIES = new Set(["Resources", "Misc", GEAR]);
const QUEST_PATH = /Quest\//;
const QUEST_TYPES = new Set(["Key", "Misc"]);
const TEST_NAME = /^Test /;
const EVENT_PATH = /[a-z]Event[^/]*$/;
const STAT_HELMET = /^Arcane .+ Helmet$/;
const PLATINUM = "Platinum";
const EVENT = "Event";

export interface CollectibleSources {
  raw: readonly RawEntry[];
  arsenal: readonly CatalogItem[];
  relics: ReadonlyMap<string, Relic>;
  regions: RegionResources;
  wiki: Wiki;
  curated: { has(name: string): boolean };
}

export type LeftOut = "cosmetic" | "part" | "standing" | "event" | "gone";

export function leftOutBy(
  entry: Pick<RawEntry, "uniqueName" | "name" | "type" | "category" | "components" | "drops">,
  wiki: Wiki,
): LeftOut | null {
  if (isCosmetic(entry)) return "cosmetic";
  if (isPartOfOther(entry, wiki)) return "part";
  if (STANDING_ONLY.has(entry.type ?? "")) return "standing";
  if (!PLAYED_CATEGORIES.has(entry.category ?? "")) return null;
  if (wiki.unavailable.has(displayName(entry.name) ?? "")) return "gone";
  return isOfEvent(entry, wiki) ? "event" : null;
}

function isPartOfOther(
  entry: Pick<RawEntry, "uniqueName" | "name" | "type" | "components">,
  wiki: Wiki,
): boolean {
  const questMade = QUEST_PATH.test(entry.uniqueName ?? "") && QUEST_TYPES.has(entry.type ?? "");
  return (
    entry.type === FOCUS_NODE ||
    TEST_NAME.test(entry.name ?? "") ||
    (questMade &&
      (entry.components ?? []).length > 0 &&
      !eventOffers(wiki).has(displayName(entry.name) ?? ""))
  );
}

const soldOnlyInEvents = new WeakMap<Wiki, NameMap<boolean>>();

function eventOffers(wiki: Wiki): NameMap<boolean> {
  const cached = soldOnlyInEvents.get(wiki);
  if (cached) return cached;
  const out = new NameMap<boolean>();
  for (const [name, offers] of vendorIndex(wiki))
    out.set(
      name,
      offers.every((one) => one.event),
    );
  soldOnlyInEvents.set(wiki, out);
  return out;
}

function isOfEvent(
  entry: Pick<RawEntry, "uniqueName" | "name" | "category" | "components" | "drops">,
  wiki: Wiki,
): boolean {
  const name = displayName(entry.name) ?? "";
  if (entry.category === GEAR && !entry.drops?.length && eventOffers(wiki).get(name)) return true;
  const named = [entry.name, ...(entry.components ?? []).map((one) => one.name)];
  return (
    EVENT_PATH.test(entry.uniqueName ?? "") ||
    named.some((name) => wiki.resources.get(displayName(name) ?? "")?.type === EVENT)
  );
}

function isCosmetic(entry: Pick<RawEntry, "uniqueName" | "name" | "type" | "category">): boolean {
  const name = displayName(entry.name) ?? "";
  if (STAT_HELMET.test(name) || FAMILIES.some((one) => one.pattern.test(name))) return false;
  return (
    COSMETIC_CATEGORIES.has(entry.category ?? "") ||
    COSMETIC_TYPES.has(entry.type ?? "") ||
    COSMETIC_PATH.test(entry.uniqueName ?? "") ||
    (entry.category !== MODS && COSMETIC_NAME.test(name))
  );
}

export function buildCollectibleCatalog(sources: CollectibleSources): Map<string, Collectible> {
  const arsenal = new Set(sources.arsenal.map((item) => item.name));
  const regions = resourceRegions(sources.regions);
  const offers = vendorIndex(sources.wiki);
  const honorias = sources.wiki.honorias;
  const out = new Map<string, Collectible>();

  for (const entry of sources.raw) {
    const name = displayName(entry.name);
    const category = entry.category;
    if (!name || !category || arsenal.has(name) || leftOutBy(entry, sources.wiki)) continue;
    const family = FAMILIES.find((one) => one.pattern.test(name)) ?? null;
    const group = family ? "other" : groupOf(category, entry.type, entry.uniqueName ?? "");
    if (!group) continue;

    const fact = sources.wiki.resources.get(name);
    const source = fact?.location ?? null;
    const found = regions.get(name) ?? namedRegion(source, sources.regions);
    const drops = ownDrops(entry, name, found.length === 0);
    const sold = offers.get(name) ?? [];
    const honoria = honorias.get(name) ?? null;
    const incarnon = INCARNON.test(name);
    const recipe = recipeOf(entry);
    const made = (recipe?.ingredients.length ?? 0) > 0;
    const known =
      drops.length > 0 ||
      found.length > 0 ||
      sold.length > 0 ||
      source !== null ||
      made ||
      sources.wiki.baro.get(name) !== undefined ||
      sources.curated.has(name);
    const documented = family !== null && (told(honoria) || incarnon);
    if (!known && !documented) continue;

    const imageUrl = artOf(
      entry.imageName,
      fact?.image ?? entry.wikiImage ?? INNER_ART[name] ?? null,
    );
    const existing = out.get(name);
    if (existing && existing.drops.length >= drops.length) {
      if (existing.imageUrl === null && imageUrl !== null) {
        out.set(name, {
          ...existing,
          imageUrl,
          uniqueName: entry.uniqueName ?? existing.uniqueName,
        });
      }
      continue;
    }

    out.set(name, {
      name,
      uniqueName: entry.uniqueName ?? "",
      group,
      kind:
        group === "resources" && !RESOURCE_TYPES.has(entry.type ?? "")
          ? RESOURCE_KIND
          : (entry.type ?? category),
      family: family?.family ?? null,
      imageUrl: imageUrl ?? existing?.imageUrl ?? null,
      wikiUrl: entry.wikiaUrl ?? titleUrl(sources.wiki, name),
      drops,
      regions: found,
      relic: null,
      offers: sold,
      honoria,
      incarnon,
      recipe,
      source,
      releaseDate: typeof entry.releaseDate === "string" ? entry.releaseDate : null,
    });
  }

  for (const relic of sources.relics.values()) {
    out.set(relic.name, {
      name: relic.name,
      uniqueName: relic.uniqueName,
      group: "relics",
      kind: "Relic",
      family: null,
      imageUrl: relic.imageUrl,
      wikiUrl: relic.wikiUrl,
      drops: [],
      regions: [],
      relic,
      offers: (offers.get(relic.name) ?? []).filter((offer) => offer.place !== null),
      honoria: null,
      incarnon: false,
      recipe: null,
      source: null,
      releaseDate: null,
    });
  }

  return out;
}

function displayName(raw: string | undefined): string | undefined {
  const name = raw?.replace(TAG, "").trim();
  return name === undefined ? undefined : (INNER_NAMES[name] ?? name);
}

function groupOf(
  category: string,
  type: string | undefined,
  uniqueName: string,
): CollectibleGroup | null {
  if (type && TYPED.has(type)) return "other";
  const group = CATEGORIES[category];
  if (!group) return null;
  if (group !== "other") return group;
  if ((type && RESOURCE_TYPES.has(type)) || RESOURCE_PATH.test(uniqueName)) return "resources";
  return group;
}

function ownDrops(entry: RawEntry, name: string, bundles: boolean): CatalogDrop[] {
  const single = dropsNamed(entry, (type) => type === name || type.replace(HOUSE, "") === name);
  if (single.length > 0 || !bundles) return single;
  return dropsNamed(entry, (type) => type.replace(BUNDLE, "") === name);
}

function dropsNamed(entry: RawEntry, named: (type: string) => boolean): CatalogDrop[] {
  const out: CatalogDrop[] = [];
  for (const drop of entry.drops ?? []) {
    if (typeof drop.location !== "string") continue;
    if (typeof drop.type === "string" && !named(drop.type)) continue;
    out.push({
      location: drop.location,
      type: drop.type ?? null,
      chance: typeof drop.chance === "number" ? drop.chance : null,
      rarity: drop.rarity ?? null,
    });
  }
  return out;
}

const BLUEPRINT_SUFFIX = / Blueprint$/i;
const QUANTITY = / x\d+$/i;
const BUNDLE = /^\d+x /i;
const HOUSE = /^(Lavan|Vidar|Zetki) /;

const RECIPE_SKIP = "Blueprint";

function recipeOf(entry: RawEntry): CollectibleRecipe | null {
  const ingredients = (entry.components ?? [])
    .filter((one) => typeof one.name === "string" && one.name !== RECIPE_SKIP)
    .map((one) => ({ name: (one.name ?? "").trim(), count: one.itemCount ?? 1 }));
  if (ingredients.length === 0 && !entry.buildPrice) return null;
  return { credits: entry.buildPrice ?? null, ingredients };
}

export function buildGearRecipes(raw: readonly RawEntry[]): Map<string, CollectibleRecipe> {
  const out = new Map<string, CollectibleRecipe>();
  for (const entry of raw) {
    const recipe = recipeOf(entry);
    if (entry.name && recipe && recipe.ingredients.length > 0) out.set(entry.name, recipe);
  }
  return out;
}

function titleUrl(wiki: Wiki, name: string): string | null {
  const title = wiki.titles.get(name);
  return title === undefined ? null : wikiUrl(title);
}

function vendorIndex(wiki: Wiki): NameMap<CollectibleOffer[]> {
  const out = new NameMap<CollectibleOffer[]>();
  for (const vendor of wiki.vendors) {
    for (const offer of vendor.offers) {
      const item = offer.item.replace(BLUEPRINT_SUFFIX, "").replace(QUANTITY, "");
      const list = out.get(item) ?? [];
      list.push({
        vendor: vendor.name,
        place: vendor.place,
        count: offer.count,
        link: vendor.link,
        currency: vendor.currency,
        cost: offer.cost,
        rank: offer.rank,
        quest: offer.quest,
        event: vendor.kind === EVENT,
        blueprint: BLUEPRINT_SUFFIX.test(offer.item),
      });
      out.set(item, list);
    }
  }
  for (const list of out.values()) {
    list.sort(
      (a, b) =>
        Number(a.event) - Number(b.event) ||
        Number(a.currency === PLATINUM) - Number(b.currency === PLATINUM),
    );
  }
  return out;
}

function namedRegion(location: string | null, regions: RegionResources): string[] {
  const region = SYSTEM_REGION.exec(location ?? "")?.[1];
  return region !== undefined && region in regions ? [region] : [];
}

function resourceRegions(regions: RegionResources): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [region, resources] of Object.entries(regions)) {
    for (const resource of resources) out.set(resource, [...(out.get(resource) ?? []), region]);
  }
  return out;
}

interface CollectibleRoute {
  place: string | null;
  node: string | null;
  mission: string | null;
  rotation: string | null;
  chance: number | null;
}

interface HeldReward extends RelicReward {
  imageUrl: string | null;
}

export interface CollectibleView {
  collectible: Collectible;
  routes: CollectibleRoute[];
  others: number;
  rewards: HeldReward[];
}

export interface ViewSources {
  rewards: PlaceRewards;
  arsenal: readonly CatalogItem[];
  collectibles: ReadonlyMap<string, Collectible>;
}

const ROUTES_SHOWN = 5;

export function collectibleView(
  sources: ViewSources,
  collectible: Collectible,
  known: ReadonlySet<string>,
  reached: ReadonlySet<string>,
): CollectibleView {
  const found: CollectibleRoute[] = collectible.relic
    ? collectible.relic.farms.map((farm) => ({ ...farm }))
    : routesFor(collectible.drops, collectible.name, known).map((route) => ({
        place:
          route.place === null
            ? null
            : proximaPlace(sources.rewards, route.place, route.nodes, route.source),
        node: route.nodes.slice(0, 2).join(", ") || null,
        mission: route.source,
        rotation:
          route.rotations.length > 1
            ? `${route.rotations[0]}–${route.rotations[route.rotations.length - 1]}`
            : (route.rotations[0] ?? null),
        chance: route.chance,
      }));
  const isReached = (route: CollectibleRoute) => route.place !== null && reached.has(route.place);
  const all = found
    .map((route, index) => ({ route, index }))
    .sort(
      (a, b) =>
        (b.route.chance ?? 0) - (a.route.chance ?? 0) ||
        Number(isReached(b.route)) - Number(isReached(a.route)) ||
        a.index - b.index,
    )
    .map((entry) => entry.route);

  const art = rewardArt(sources);
  return {
    collectible,
    routes: all.slice(0, ROUTES_SHOWN),
    others: Math.max(all.length - ROUTES_SHOWN, 0),
    rewards: (collectible.relic?.rewards ?? []).map((reward) => ({
      ...reward,
      imageUrl: art.get(reward.name.toLowerCase()) ?? null,
    })),
  };
}

const artCache = new WeakMap<ReadonlyMap<string, Collectible>, Map<string, string>>();

function rewardArt(sources: ViewSources): Map<string, string> {
  const cached = artCache.get(sources.collectibles);
  if (cached) return cached;
  const art = new Map<string, string>();
  for (const item of sources.arsenal) {
    for (const part of item.recipe?.parts ?? []) {
      if (part.imageUrl === null) continue;
      const name = part.name.startsWith(`${item.name} `) ? part.name : `${item.name} ${part.name}`;
      art.set(name.toLowerCase(), part.imageUrl);
      art.set(`${name} blueprint`.toLowerCase(), part.imageUrl);
    }
    if (item.imageUrl !== null) art.set(item.name.toLowerCase(), item.imageUrl);
  }
  for (const entry of sources.collectibles.values()) {
    if (entry.imageUrl !== null && !art.has(entry.name.toLowerCase())) {
      art.set(entry.name.toLowerCase(), entry.imageUrl);
    }
  }
  artCache.set(sources.collectibles, art);
  return art;
}

function told(honoria: WikiHonoria | null): boolean {
  return honoria !== null && (honoria.description !== null || honoria.price.length > 0);
}

function artOf(imageName: string | undefined, wikiImage: string | null): string | null {
  if (imageName && imageName !== PLACEHOLDER_ART) return `${ICON_BASE}/${imageName}`;
  return wikiImage === null ? null : wikiFileUrl(wikiImage);
}
