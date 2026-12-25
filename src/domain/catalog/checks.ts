import type { GameRules } from "@/domain/catalog/rules";
import { circuitStatus, type CircuitMode } from "@/domain/catalog/circuit";
import type { CollectibleView } from "@/domain/catalog/collectibles";
import {
  findCollectible,
  isCatalogued,
  type CatalogData,
  type Opening,
} from "@/domain/catalog/data";
import type { Dossier } from "@/domain/catalog/dossier";
import { BLUEPRINT_ART, type SlotKind } from "@/domain/catalog/items";
import { foePage, placePage, playedPage } from "@/domain/catalog/links";
import { oneIn } from "@/domain/catalog/odds";
import { rewardRoutes } from "@/domain/catalog/rewards";
import {
  blueprintRoutes,
  hubOf,
  chanceOf,
  collectibleRoutes,
  junctionTo,
  resolveAcquisition,
  routeArea,
  routeRequirements,
  type Acquisition,
  type AcquisitionSystem,
  type AdversarySystem,
  type CompanionSystem,
  type Requirement,
  type ResolvedPart,
  type EnemyRoute,
  type Route,
} from "@/domain/catalog/scenario";
import { curatedFor, vendorGates, type Cost, type CuratedSource } from "@/domain/catalog/sources";
import { honoriaSeller, researchFor, sameName } from "@/domain/catalog/wiki";
import { questNeeds, questsBefore } from "@/domain/narrative/chain";
import type { Quest } from "@/domain/narrative/schema";
import { placeGap, rankGap, type Reach, type ReachGap } from "@/domain/place/reach";
import { wikiFileUrl } from "@/domain/wiki-links";

type None = Record<never, never>;

type OddsUnit = "run" | "kill";

interface Odds {
  rotation: string | null;
  stage: string | null;
  chance: number | null;
  runs: number | null;
  unit: OddsUnit;
}

interface RelicFacts {
  rarity: string | null;
  intact: number | null;
  radiant: number | null;
  vaulted: boolean;
  farm: { place: string; node: string } | null;
}

interface Says {
  sectionPrerequisites: None;
  sectionHowToGet: None;
  sectionAcquisition: None;
  sectionBlueprints: None;
  sectionComponents: None;
  partSection: { part: string; count: number };
  partTitle: { part: string; count: number };
  groupHere: { places: string[] };
  groupElsewhere: None;

  masteryTitle: { rank: number };
  masteryDetail: { now: number; required: number };
  masteryUnknownDetail: None;
  questTitle: { quest: string };
  questDetail: None;
  questsTitle: { count: number };
  questsDetail: { quests: string[] };
  junctionsTitle: { count: number };
  junctionsDetail: { junctions: { junction: string; from: string | null }[] };
  placesTitle: { count: number };
  placesDetail: { places: { place: string; junction: string | null; from: string | null }[] };
  questStartTitle: { quest: string };
  modeStartTitle: { mode: string };
  needTitle: { need: string };
  starChartTitle: None;
  starChartDetail: { place: string | null };
  intrinsicsTitle: { rank: number | null };
  intrinsicsDetail: None;
  nemesisTitle: { name: string };
  nemesisDetail: None;
  clanTitle: None;
  clanDetail: { item: string; lab: string };
  rankTitle: { rank: string; vendor: string };
  rankDetail: { rank: string; vendor: string };
  reachTitle: { place: string };
  junctionDetail: { junction: string; from: string };
  firstPlanetDetail: None;
  openedByDetail: { quest: string };
  openedAfterDetail: { place: string };
  slotTitle: { kind: SlotKind };
  slotDetail: None;

  buyTitle: { item: string };
  marketTitle: None;
  marketDetail: { credits: number };
  marketBrief: { credits: number };
  vendorTitle: { vendor: string };
  vendorBlueprintTitle: { vendor: string };
  vendorDetail: {
    vendor: string;
    place?: string | null;
    count?: number;
    cost: number | null;
    currency: string | null;
    rank: string | null;
    quest: string | null;
    blueprint?: boolean;
  };
  vendorBrief: {
    vendor: string;
    cost: number | null;
    currency: string | null;
    rank: string | null;
  };
  priceBrief: { cost: number | null; currency: string | null; rank: string | null };
  locatorDetail: { key: string; vendor: string; node: string | null };
  researchTitle: { lab: string };
  researchDetail: { lab: string };
  partResearchedDetail: { lab: string };

  playTitle: { node: string };
  cachesTitle: { node: string };
  endlessDetail: { tiers: number[]; chance: number | null; runs: number | null };
  playBountiesTitle: { place: string };
  bountyTitle: { tier: string; low: string | null; high: string | null };
  phaseTitle: { name: string; phase: number };
  bountyTierDetail: { low: string; high: string };
  defeatTitle: { source: string };
  openTitle: { thing: string };
  openRelicTitle: { relic: string; vaulted: boolean };
  nodeDetail: { place: string; mission: string | null; boss: string | null };
  odds: Odds;
  oddsBrief: Odds;
  relicOdds: RelicFacts;
  relicBrief: RelicFacts;
  dropDetail: { place: string; node: string };
  nodeOn: { node: string; place: string };
  partsUnknown: None;
  noRouteTitle: None;

  resourceTitle: { name: string; count: number };
  resourceDetail: { rarity: string | null; location: string | null };
  madeDetail: { ingredients: { name: string; count: number }[]; credits: number | null };
  weaponTitle: { name: string; count: number };
  weaponDetail: None;
  partConsumedDetail: None;
  partOfDetail: { item: string };
  sonDetail: None;
  openVoidRelicTitle: None;
  blueprintRelicDetail: { count: number; relics: string[]; vaulted: boolean };
  relicsBrief: { count: number };
  relicSourceDetail: { relics: string[]; vaulted: boolean };
  creditsTitle: { credits: number };
  creditsDetail: None;
  currencyTitle: { cost: number; currency: string; vendor: string };
  ducatsTitle: { ducats: number };
  ducatsDetail: None;
  invasionDetail: { missions: number };
  standingDetail: { vendor: string };

  anyMissionTitle: { place: string };
  chanceUnknownDetail: None;
  steelPathDetail: None;
  regionDetail: { rarity: string | null };
  tradePlayerTitle: None;
  blueprintDropsDetail: None;
  foundryTitle: None;
  foundryDetail: None;
  foundryBrief: None;
  relicVaulted: None;
  relicStillDrops: None;

  railjackTitle: None;
  confrontationDetail: { place: string };
  relayTitle: None;
  unlockTitle: { hub: string };
  findTitle: { larva: string };
  vanquishTitle: { adversary: string };
  tradeTitle: { adversary: string };
  baroTitle: None;
  baroDetail: { lastOffered: string | null };
  baroPriceDetail: { credits: number | null; ducats: number | null; lastOffered: string | null };
  baroBrief: { credits: number | null; ducats: number | null };
  invasionTitle: None;

  acquireTitle: { name: string; count: number };
  addTitle: { name: string };
  useIncubatorTitle: None;
  incubateDetail: { item: string; templates: number };
  cystIncubateDetail: None;
  existingKavatTitle: None;
  existingKavatDetail: None;
  infectTitle: None;
  infectDetail: None;
  lureTitle: { lure: string };
  imprintTitle: None;
  imprintDetail: None;
  secondImprintTitle: None;
  secondImprintDetail: { imprints: number };
  breedTitle: { item: string };
  breedDetail: None;
  visitSonTitle: None;
  captureTitle: None;
  captureDetail: { species: string };
  mutagenTitle: None;
  antigenTitle: None;
  sonPartsDetail: { rank: string | null; cost: number | null };
  returnTitle: None;
  returnDetail: { species: string };
  gildTitle: None;
  gildDetail: { rank: number };
  houndTitle: None;
  houndDetail: None;

  vaultedTitle: None;
  vaultedDetail: { item: string };
  vaultedBrief: None;
  resurgenceDetail: { item: string; expiry: string | null };
  resurgenceBrief: { expiry: string | null };
  ayaTitle: None;
  ayaDetail: { place: string; chance: number | null };
  ayaBrief: { place: string; chance: number | null };
  varziaTitle: None;
  varziaDetail: { location: string | null; expiry: string | null };
  varziaBrief: { location: string | null; expiry: string | null };
  resurgenceRelicTitle: { relic: string };
  resurgenceRelicDetail: {
    aya: number;
    rarity: string;
    intact: number | null;
    radiant: number | null;
  };
  ayaPrice: { aya: number };
  wholeTitle: { item: string };
  wholeDetail: { regalAya: number };
  wholeBrief: { regalAya: number };

  costs: { costs: Cost[] };
  percent: { chance: number };
  approxPercent: { chance: number };
  otherWays: { ways: { title: Phrase; brief: Part[] }[] };
  onPlanet: { planet: string };
  curatedVendorTitle: { vendor: string; thing: string | null };
  curatedVendorDetail: {
    vendor: string;
    place: string | null;
    costs: Cost[];
    rank: string | null;
    built: string | null;
    earned: string | null;
  };
  copiesTitle: { vendor: string };
  copiesDetail: { vendor: string; costs: Cost[] };
  marketTitle2: { blueprint: boolean };
  marketPriceDetail: {
    credits: number | null;
    platinum: number | null;
    bundle: string | null;
    blueprint: boolean;
  };
  marketPriceBrief: { credits: number | null; platinum: number | null };
  questRewardTitle: { quest: string };
  questRewardDetail: { quest: string; choice: boolean };
  junctionTitle: { junction: string };
  junctionRewardDetail: { from: string | null };
  enigmaTitle: None;
  enigmaDetail: { chance: number };
  anniversaryTitle: None;
  anniversaryDetail: { year: number | null; month: string };
  unavailableTitle: None;
  unavailableDetail: { reason: string; event: string | null; until: string | null };
  raceTitle: { race: string };
  raceDetail: { place: string };
  challengeTitle: { challenge: string };
  challengeDetail: { place: string };
  bundledTitle: { things: string[] };
  bundledDetail: { things: string[] };
  primeAccessTitle: { warframe: string };
  primeAccessDetail: {
    from: string;
    until: string | null;
    warframe: string;
    resurgence: boolean;
  };
  adversaryTitle: { adversary: string; element: string | null };
  adversaryDetail: { chance: number };
  nightwaveTitle: None;
  nightwaveDetail: { ranks: { season: string; rank: number }[] };
  nightwaveBrief: { ranks: { season: string; rank: number }[] };
  dropTitle: { source: string };
  dropBlueprintDetail: { chance: number | null };
  scanTitle: { target: string };
  scanDetail: { chance: number };
  cystTitle: { warframe: string };
  cystDetail: { days: number; hours: number };
  dojoTitle: { room: string };
  dojoDetail: { room: string; credits: number | null };
  eventTitle: { event: string };
  eventDetail: { vendor: string | null; costs: Cost[] | null; progress: number | null };
  goalTitle: { focus: number; wearing: string };
  weeklyTitle: { mission: string };
  tributeTitle: None;
  tributeDetail: { days: number[] };
  weeklyDetail: {
    boss: string | null;
    pulses: number | null;
    rank: string | null;
    weekly: GameRules["weekly"];
  };
  goalDetail: None;
  circuitModeTitle: { mode: CircuitMode };
  circuitWeeksDetail: { weeksAway: number | null; tiers: readonly number[] };
  circuitBrief: { weeksAway: number };
  cavaleroDetail: { platinum: number; now: boolean };
  honoriaEarnTitle: None;
}

export type Phrase = { [K in keyof Says]: { say: K } & Says[K] }[keyof Says];

export type Part = string | Phrase;

function say<K extends keyof Says>(
  key: K,
  ...fields: [keyof Says[K]] extends [never] ? [] : [Says[K]]
) {
  return { say: key, ...fields[0] } as Phrase;
}

export type ProseSource = "mechanics" | "acquisition" | "lead";

export interface ProseAsk {
  title: string;
  source: ProseSource;
}

export interface StepRow {
  id: string;
  title: Phrase;
  detail: Part[];
  brief: Part[];
  where: Part[];
  prose: ProseAsk | null;
  wikiTitle: string | null;
  imageUrl: string | null;
  place: string | null;
  best: boolean;
  alternative: boolean;
  optional: boolean;
  done: boolean;
  thing: string | null;
  gear: { name: string; count: number } | null;
  route?: Phrase;
}

interface StepGroup {
  title: Phrase | null;
  rows: StepRow[];
}

export interface StepSection {
  id: string;
  title: Phrase;
  imageUrl: string | null;
  checkable: boolean;
  groups: StepGroup[];
}

export interface StepPlan {
  sections: StepSection[];
}

export interface VarziaStock {
  location: string | null;
  expiry: string | null;
  offers: { uniqueName: string; regalAya: number | null; aya: number | null }[];
}

export interface Reader {
  now: number;
  masteryRank?: number;
  varzia?: VarziaStock | null;
  done?: ReadonlySet<string>;
  placeLeft?: string | null;
}

const ALTERNATIVES_SHOWN = 4;
const STANDING = "Standing";
const ENEMY_FLOOR = 0.5;
const ENEMY = "enemy";
const PHASE = /^Level [\d\s-]+?\s+(.+?) - Phase (\d+)$/i;
const MAIN_PART = "Blueprint";
const JUNCTION = / Junction$/;
const BUY_FIRST = new Set<Route["kind"]>(["market", "vendor", "research"]);
const PLATINUM = "Platinum";
const BOUNTY = "Bounty";
const SON = "Son";
const BOUNTY_LEVELS = /Level\s+(\d+)\s*-\s*(\d+)/;

const MUTAGEN = "Mutagen";
const ANTIGEN = "Antigen";
const STEEL_PATH = "The Steel Path";
const FOCUS_TAG = "Focus";
const AYA = "Aya";
const CAVALERO = "Cavalero";
const CREDITS = "Credits";
const DUCATS = "Orokin Ducats";
const VOID_RELIC_WIKI = "Void Relic";

const MASTERY_WIKI = "Mastery Rank";
const INTRINSICS_WIKI = "Intrinsics";
const CLAN_WIKI = "Clan Dojo";
const RAILJACK_WIKI = "Railjack";
const RELAY_WIKI = "Relay";
const BLUEPRINT_TOLD = /\bblueprint\b/;
const BARO_WIKI = "Baro Ki'Teer";
const INVASION_WIKI = "Invasion";
const INCUBATOR_WIKI = "Incubator";
const KAVAT_WIKI = "Kavat";
const INFECT_WIKI = "Plains of Eidolon";
const SON_WIKI = "Son";
const CONSERVATION_WIKI = "Conservation";
const GILD_WIKI = "Gilding";
const HOUND_WIKI = "Hound";
const VAULT_WIKI = "Prime Vault";
const VARZIA_WIKI = "Varzia";
const CIRCUIT_WIKI = "The Circuit";
const HONORIA_WIKI = "Honoria";
const MARKET_WIKI = "Market";
const NIGHTWAVE_WIKI = "Nightwave";
const TRADING_WIKI = "Trading";
const STAR_CHART_WIKI = "Star Chart";
const STAR_CHART_ROW = "star-chart";
const RELAY_NEED = /\bRelay\b/;

function circuitTiers(
  data: CatalogData,
  mode: CircuitMode,
  tier: number | null,
): readonly number[] {
  if (mode === "steelPath") return data.wiki.rules.incarnonTiers;
  return tier === null ? [] : [tier];
}

function slotWiki(kind: SlotKind): string {
  return kind === "Companion" ? "Companion" : "Slots";
}

function parts(...values: (Part | null | undefined)[]): Part[] {
  return values.filter((one): one is Part => one !== null && one !== undefined && one !== "");
}

function row(
  id: string,
  title: Phrase,
  rest: Partial<Omit<StepRow, "id" | "title">> = {},
): StepRow {
  return {
    id,
    title,
    detail: rest.detail ?? [],
    brief: rest.brief ?? [],
    where: rest.where ?? [],
    prose: rest.prose ?? null,
    wikiTitle: rest.wikiTitle ?? null,
    imageUrl: rest.imageUrl ?? null,
    place: rest.place ?? null,
    best: rest.best ?? false,
    alternative: rest.alternative ?? false,
    optional: rest.optional ?? false,
    done: rest.done ?? false,
    thing: rest.thing ?? null,
    gear: rest.gear ?? null,
    ...(rest.route && { route: rest.route }),
  };
}

function section(
  id: string,
  title: Phrase,
  rows: StepRow[],
  extra: { imageUrl?: string | null; checkable?: boolean } = {},
): StepSection {
  return {
    id,
    title,
    imageUrl: extra.imageUrl ?? null,
    checkable: extra.checkable ?? false,
    groups: [{ title: null, rows }],
  };
}

function lead(title: string | null): ProseAsk | null {
  return title === null ? null : { title, source: "lead" };
}

function mechanics(title: string | null): ProseAsk | null {
  return title === null ? null : { title, source: "mechanics" };
}

function acquisition(title: string): ProseAsk {
  return { title, source: "acquisition" };
}

function odds(
  rotation: string | null,
  stage: string | null,
  chance: number | null,
  unit: OddsUnit = "run",
): Odds {
  return { rotation, stage, chance, runs: oneIn(chance), unit };
}

function hasOdds(value: Odds): boolean {
  return (
    value.rotation !== null || value.stage !== null || (value.chance !== null && value.chance > 0)
  );
}

function oddsDetail(value: Odds): Phrase | null {
  return hasOdds(value) ? say("odds", value) : null;
}

function oddsBrief(value: Odds): Phrase | null {
  return hasOdds(value) ? say("oddsBrief", value) : null;
}

function relicOddsDetail(facts: RelicFacts): Phrase | null {
  const empty =
    facts.rarity === null &&
    facts.intact === null &&
    facts.radiant === null &&
    !facts.vaulted &&
    facts.farm === null;
  return empty ? null : say("relicOdds", facts);
}

function relicBrief(facts: RelicFacts): Phrase | null {
  const empty = facts.rarity === null && facts.intact === null && facts.radiant === null;
  return empty ? null : say("relicBrief", facts);
}

function priceBrief(cost: number | null, currency: string | null, rank: string | null) {
  return cost === null && rank === null ? null : say("priceBrief", { cost, currency, rank });
}

function resourceDetail(rarity: string | null, location: string | null): Phrase | null {
  return rarity === null && location === null ? null : say("resourceDetail", { rarity, location });
}

function madeDetail(data: CatalogData, name: string): Phrase | null {
  const recipe = data.gear.get(name);
  if (!recipe || recipe.ingredients.length === 0) return null;
  return say("madeDetail", { ingredients: [...recipe.ingredients], credits: recipe.credits });
}

function resourceFacts(
  data: CatalogData,
  name: string,
  fact: { rarity: string | null; location: string | null } | undefined,
): Part[] {
  return parts(
    (fact ? resourceDetail(fact.rarity, fact.location) : null) ??
      madeDetail(data, name) ??
      relicDetail(data, name),
  );
}

function relicDetail(data: CatalogData, name: string): Phrase | null {
  const relics = [...data.relics.values()].filter((relic) =>
    relic.rewards.some((reward) => reward.name === name),
  );
  if (relics.length === 0) return null;
  const open = relics.filter((relic) => !relic.vaulted);
  const shown = (open.length > 0 ? open : relics).map((relic) => relic.name.replace(/ Relic$/, ""));
  return say("relicSourceDetail", { relics: shown.slice(0, 3), vaulted: open.length === 0 });
}

function levels(tier: string): { low: string; high: string } | null {
  const found = BOUNTY_LEVELS.exec(tier);
  return found?.[1] && found[2] ? { low: found[1], high: found[2] } : null;
}

function relicFacts(route: Extract<Route, { kind: "relic" }>, status: boolean): RelicFacts {
  return {
    rarity: route.offer.rarity,
    intact: route.offer.intact,
    radiant: route.offer.radiant,
    vaulted: status && route.offer.vaulted,
    farm:
      status && route.offer.farm
        ? { place: route.offer.farm.place, node: route.offer.farm.node }
        : null,
  };
}

function junctionFrom(data: CatalogData, name: string): string | null {
  return data.wiki.nodes.find((node) => node.name === name)?.planet ?? null;
}

interface Facts {
  title: Phrase;
  detail: Part | null;
  brief: Part[];
}

function curatedFacts(
  data: CatalogData,
  reader: Reader,
  source: CuratedSource,
  item: string,
): Facts {
  switch (source.type) {
    case "vendor": {
      const price = say("costs", { costs: source.costs });
      return {
        title: say("curatedVendorTitle", { vendor: source.vendor, thing: source.thing ?? null }),
        detail: say("curatedVendorDetail", {
          vendor: source.vendor,
          place: source.place ?? null,
          costs: source.costs,
          rank: source.rank ?? null,
          built: source.thing ? item : null,
          earned: source.earned ?? null,
        }),
        brief: parts(source.place, price, source.rank),
      };
    }
    case "copies":
      return {
        title: say("copiesTitle", { vendor: source.vendor }),
        detail: say("copiesDetail", { vendor: source.vendor, costs: source.costs }),
        brief: parts(say("costs", { costs: source.costs })),
      };
    case "market":
      return {
        title: say("marketTitle2", { blueprint: source.blueprint ?? false }),
        detail: say("marketPriceDetail", {
          credits: source.credits ?? null,
          platinum: source.platinum ?? null,
          bundle: source.bundle ?? null,
          blueprint: source.blueprint ?? false,
        }),
        brief: parts(
          say("marketPriceBrief", {
            credits: source.credits ?? null,
            platinum: source.platinum ?? null,
          }),
        ),
      };
    case "quest":
      return {
        title: say("questRewardTitle", { quest: source.quest }),
        detail: say("questRewardDetail", { quest: source.quest, choice: source.choice ?? false }),
        brief: [],
      };
    case "junction": {
      const from = junctionFrom(data, source.junction);
      return {
        title: say("junctionTitle", { junction: source.junction }),
        detail: say("junctionRewardDetail", { from }),
        brief: parts(from),
      };
    }
    case "enigma":
      return {
        title: say("enigmaTitle"),
        detail: say("enigmaDetail", { chance: source.chance }),
        brief: parts(say("percent", { chance: source.chance })),
      };
    case "invasion":
      return { title: say("invasionTitle"), detail: null, brief: [] };
    case "anniversary":
      return {
        title: say("anniversaryTitle"),
        detail: say("anniversaryDetail", {
          year: source.year ?? null,
          month: data.wiki.rules.anniversaryMonth,
        }),
        brief: [],
      };
    case "unavailable":
      return {
        title: say("unavailableTitle"),
        detail: say("unavailableDetail", {
          reason: source.reason,
          event: source.event ?? null,
          until: source.until ?? null,
        }),
        brief: parts(source.event),
      };
    case "race":
      return {
        title: say("raceTitle", { race: source.race }),
        detail: say("raceDetail", { place: source.place }),
        brief: parts(source.place),
      };
    case "challenge":
      return {
        title: say("challengeTitle", { challenge: source.challenge }),
        detail: say("challengeDetail", { place: source.place }),
        brief: parts(source.place),
      };
    case "bundled":
      return {
        title: say("bundledTitle", { things: source.with }),
        detail: say("bundledDetail", { things: source.with }),
        brief: [],
      };
    case "primeAccess":
      return {
        title: say("primeAccessTitle", { warframe: source.warframe }),
        detail: say("primeAccessDetail", {
          from: source.from,
          until: source.until ?? null,
          warframe: source.warframe,
          resurgence: source.resurgence ?? false,
        }),
        brief: [],
      };
    case "adversary":
      return {
        title: say("adversaryTitle", {
          adversary: source.adversary,
          element: source.element ?? null,
        }),
        detail: say("adversaryDetail", { chance: source.chance }),
        brief: parts(say("approxPercent", { chance: source.chance })),
      };
    case "nightwave":
      return {
        title: say("nightwaveTitle"),
        detail: say("nightwaveDetail", { ranks: source.ranks }),
        brief: parts(say("nightwaveBrief", { ranks: source.ranks })),
      };
    case "drop":
      return {
        title: say("dropTitle", { source: source.source }),
        detail: say("dropBlueprintDetail", { chance: source.chance ?? null }),
        brief: source.chance === undefined ? [] : parts(say("percent", { chance: source.chance })),
      };
    case "scan":
      return {
        title: say("scanTitle", { target: source.target }),
        detail: say("scanDetail", { chance: source.chance }),
        brief: parts(say("percent", { chance: source.chance })),
      };
    case "cyst":
      return {
        title: say("cystTitle", { warframe: source.warframe }),
        detail: say("cystDetail", { days: source.days, hours: data.wiki.rules.cystHours }),
        brief: [],
      };
    case "dojo":
      return {
        title: say("dojoTitle", { room: source.room }),
        detail: say("dojoDetail", { room: source.room, credits: source.credits ?? null }),
        brief:
          source.credits === undefined
            ? []
            : parts(say("marketPriceBrief", { credits: source.credits, platinum: null })),
      };
    case "event": {
      const price = source.costs ? say("costs", { costs: source.costs }) : null;
      return {
        title: say("eventTitle", { event: source.event }),
        detail: say("eventDetail", {
          vendor: source.vendor ?? null,
          costs: source.costs ?? null,
          progress: source.progress ?? null,
        }),
        brief: parts(price),
      };
    }
    case "tribute":
      return {
        title: say("tributeTitle"),
        detail: say("tributeDetail", { days: source.days }),
        brief: [],
      };
    case "told":
      return { title: say("noRouteTitle"), detail: source.how, brief: parts(source.place) };
    case "goal":
      return {
        title: say("goalTitle", { focus: source.focus, wearing: source.wearing }),
        detail: say("goalDetail"),
        brief: [],
      };
    case "weekly":
      return {
        title: say("weeklyTitle", { mission: source.mission }),
        detail: say("weeklyDetail", {
          boss: source.boss ?? null,
          pulses: source.pulses ?? null,
          weekly: data.wiki.rules.weekly,
          rank: source.rank ?? null,
        }),
        brief: parts(source.boss),
      };
    case "circuit": {
      const status = circuitStatus(data.wiki.circuit, source.mode, item, reader.now);
      const away = status?.weeksAway ?? null;
      return {
        title: say("circuitModeTitle", { mode: source.mode }),
        detail: say("circuitWeeksDetail", {
          weeksAway: away,
          tiers: circuitTiers(data, source.mode, source.tier ?? null),
        }),
        brief: away === null ? [] : parts(say("circuitBrief", { weeksAway: away })),
      };
    }
  }
}

function routeDetail(data: CatalogData, reader: Reader, route: Route, status = true): Part[] {
  switch (route.kind) {
    case "curated":
      return parts(curatedFacts(data, reader, route.source, route.item).detail);
    case "drop":
      return parts(oddsDetail(odds(route.rotation, null, route.chance)));
    case "endless":
      return parts(
        say("endlessDetail", {
          tiers: route.tiers,
          chance: route.chance,
          runs: oneIn(route.chance),
        }),
      );
    case "bounty":
      return parts(oddsDetail(odds(route.rotation, route.stage, route.chance)));
    case "enemy":
      return parts(
        oddsDetail(odds(route.rotation, null, route.chance, unitOf(data, route))) ??
          say("chanceUnknownDetail"),
        onSteelPath(data, route) ? say("steelPathDetail") : null,
      );
    case "relic":
      return parts(relicOddsDetail(relicFacts(route, status)));
    case "research":
      return parts(say("researchDetail", { lab: route.lab }));
    case "vendor":
      return parts(
        route.key
          ? say("locatorDetail", { key: route.key, vendor: route.vendor, node: route.unlocks })
          : say("vendorDetail", {
              vendor: route.vendor,
              place: route.place,
              cost: route.cost,
              currency: route.currency,
              rank: route.rank,
              quest: route.quest,
            }),
      );
    case "market":
      return parts(say("marketDetail", { credits: route.credits }));
  }
}

function routeBrief(data: CatalogData, reader: Reader, route: Route): Part[] {
  switch (route.kind) {
    case "curated":
      return curatedFacts(data, reader, route.source, route.item).brief;
    case "drop":
      return parts(oddsBrief(odds(route.rotation, null, route.chance)));
    case "enemy":
      return parts(oddsBrief(odds(route.rotation, null, route.chance, unitOf(data, route))));
    case "endless":
      return parts(oddsBrief(odds(null, null, route.chance)));
    case "bounty":
      return parts(oddsBrief(odds(route.rotation, route.stage, route.chance)));
    case "relic":
      return parts(relicBrief(relicFacts(route, false)));
    case "research":
      return parts(route.lab);
    case "vendor":
      return parts(
        say("vendorBrief", {
          vendor: route.vendor,
          cost: route.cost,
          currency: route.currency,
          rank: route.rank,
        }),
      );
    case "market":
      return parts(say("marketBrief", { credits: route.credits }));
  }
}

function routeRow(
  data: CatalogData,
  reader: Reader,
  id: string,
  route: Route,
  status = true,
): StepRow {
  const shared = {
    detail: routeDetail(data, reader, route, status),
    brief: routeBrief(data, reader, route),
  };
  switch (route.kind) {
    case "drop":
      return row(id, say(route.caches ? "cachesTitle" : "playTitle", { node: route.node }), {
        ...shared,
        where: parts(say("nodeOn", { node: route.node, place: route.place }), route.mission),
        prose: mechanics(route.mission),
        wikiTitle: playedPage(route),
        place: route.place,
      });
    case "endless":
      return row(id, say("circuitModeTitle", { mode: route.mode }), {
        ...shared,
        where: parts(say("nodeOn", { node: CIRCUIT_WIKI, place: route.place })),
        prose: lead(CIRCUIT_WIKI),
        wikiTitle: CIRCUIT_WIKI,
        place: route.place,
      });
    case "bounty": {
      const range = levels(route.tier);
      const phase = PHASE.exec(route.tier);
      return row(
        id,
        phase
          ? say("phaseTitle", { name: phase[1] ?? "", phase: Number(phase[2]) })
          : say("bountyTitle", {
              tier: route.tier,
              low: range?.low ?? null,
              high: range?.high ?? null,
            }),
        {
          ...shared,
          where: parts(route.hub, BOUNTY),
          wikiTitle: BOUNTY,
          place: route.place,
        },
      );
    }
    case "enemy":
      return row(
        id,
        route.rotation === null
          ? sourceTitle(data, route.source)
          : say("playTitle", { node: route.source.replace(REWARDS, "") }),
        {
          ...shared,
          wikiTitle: foePage(baseOf(route.source)),
          imageUrl: route.rotation === null ? sourceArt(data, route.source) : null,
        },
      );
    case "relic":
      return row(
        id,
        say("openRelicTitle", { relic: route.offer.relic, vaulted: route.offer.vaulted }),
        {
          ...shared,
          wikiTitle: route.offer.relic,
          imageUrl: route.offer.imageUrl,
          thing: route.offer.relic,
        },
      );
    case "research":
      return row(id, say("researchTitle", { lab: route.lab }), {
        ...shared,
        wikiTitle: route.lab,
      });
    case "vendor":
      return row(id, say("vendorTitle", { vendor: route.vendor }), {
        ...shared,
        wikiTitle: route.link,
        imageUrl: data.vendorArt[route.vendor] ?? null,
      });
    case "market":
      return row(id, say("marketTitle"), { ...shared, wikiTitle: MARKET_WIKI });
    case "curated":
      return curatedRow(data, id, curatedFacts(data, reader, route.source, route.item).title, {
        ...shared,
        wikiTitle: route.cite,
      });
  }
}

function curatedPage(data: CatalogData, title: Phrase): string | null {
  switch (title.say) {
    case "curatedVendorTitle":
    case "copiesTitle":
      return title.vendor;
    case "marketTitle2":
      return MARKET_WIKI;
    case "questRewardTitle":
      return questPage(data, title.quest);
    case "junctionTitle":
      return title.junction;
    case "nightwaveTitle":
      return NIGHTWAVE_WIKI;
    default:
      return null;
  }
}

function curatedRow(
  data: CatalogData,
  id: string,
  title: Phrase,
  rest: Partial<Omit<StepRow, "id" | "title">> & { wikiTitle: string },
): StepRow {
  return row(id, title, { ...rest, wikiTitle: curatedPage(data, title) ?? rest.wikiTitle });
}

function waysListed(routes: readonly Route[]): Route[] {
  const shown = routes.slice(0, ALTERNATIVES_SHOWN);
  if (shown.some((route) => route.kind === "vendor")) return shown;
  const seller = routes
    .slice(ALTERNATIVES_SHOWN)
    .find((route) => route.kind === "vendor" && Boolean(route.place));
  return seller ? [...shown.slice(0, ALTERNATIVES_SHOWN - 1), seller] : shown;
}

function alternativeRows(
  data: CatalogData,
  reader: Reader,
  part: ResolvedPart,
  status: boolean,
): StepRow[] {
  const shown = waysListed(part.routes);
  const kind = shown[0]?.kind;
  const best = bestFlags(shown.map((route) => (route.kind === kind ? chanceOf(route) : null)));
  return shown.map((route, index) => ({
    ...routeRow(data, reader, `part:${part.name}:${index}`, route, status),
    best: best[index] === true,
    alternative: index > 0,
  }));
}

function bestFlags(chances: readonly (number | null)[]): boolean[] {
  const top = chances[0] ?? null;
  const beaten = top !== null && chances.some((chance) => chance !== null && chance < top);
  return chances.map((chance) => beaten && chance === top);
}

function bestOdds(part: ResolvedPart): number {
  const first = part.routes[0];
  return (first ? chanceOf(first) : null) ?? -1;
}

function byBestOdds(parts: readonly ResolvedPart[]): ResolvedPart[] {
  return [...parts].sort((a, b) => bestOdds(b) - bestOdds(a));
}

const RARITY_ORDER = ["Common", "Uncommon", "Rare"];

function rarityRank(rarity: string | null): number {
  const index = rarity === null ? -1 : RARITY_ORDER.indexOf(rarity);
  return index === -1 ? RARITY_ORDER.length : index;
}

function sharedHub(routes: readonly (Route | undefined)[]): string | null {
  const hubs = new Set(routes.flatMap((route) => (route?.kind === "bounty" ? [route.hub] : [])));
  const [only = null] = hubs;
  return hubs.size === 1 ? only : null;
}

function howRow(data: CatalogData, reader: Reader, route: Route): StepRow {
  if (route.kind === "drop") {
    return row("how", say(route.caches ? "cachesTitle" : "playTitle", { node: route.node }), {
      detail: parts(
        say("nodeDetail", { place: route.place, mission: route.mission, boss: route.boss }),
      ),
      brief: parts(route.place, route.boss ?? route.mission),
      prose: route.boss ? lead(route.boss) : mechanics(route.mission),
      wikiTitle: playedPage(route),
      place: route.place,
    });
  }
  if (route.kind === "bounty") {
    const range = levels(route.tier);
    return row("how", say("playBountiesTitle", { place: route.hub }), {
      detail: parts(
        range ? say("bountyTierDetail", range) : null,
        ...routeDetail(data, reader, route),
      ),
      brief: routeBrief(data, reader, route),
      prose: mechanics(BOUNTY),
      wikiTitle: BOUNTY,
      place: route.place,
    });
  }
  if (route.kind === "vendor") {
    return row("how", say("vendorTitle", { vendor: route.vendor }), {
      brief: parts(priceBrief(route.cost, route.currency, route.rank)),
      prose: lead(route.link),
      wikiTitle: route.link,
      imageUrl: data.vendorArt[route.vendor] ?? null,
    });
  }
  if (route.kind === "research") {
    return { ...routeRow(data, reader, "how", route), prose: lead(route.lab) };
  }
  return {
    ...routeRow(data, reader, "how", route),
    prose: lead(route.kind === "enemy" ? route.source : null),
  };
}

const MASTERY_ROW = "mastery";

function masteryRows(required: number, masteryRank: number | undefined): StepRow[] {
  if (required === 0) return [];
  return [
    row(MASTERY_ROW, say("masteryTitle", { rank: required }), {
      detail: parts(
        masteryRank === undefined
          ? say("masteryUnknownDetail")
          : say("masteryDetail", { now: masteryRank, required }),
      ),
      wikiTitle: MASTERY_WIKI,
      done: masteryRank !== undefined && masteryRank >= required,
    }),
  ];
}

function headRows(item: Dossier["item"], masteryRank: number | undefined): StepRow[] {
  return [
    ...masteryRows(item.masteryReq, masteryRank),
    ...(item.slot === null ? [] : [slotRow(item.slot)]),
  ];
}

function withoutRepeats(rows: readonly StepRow[]): StepRow[] {
  const seen = new Set<string>();
  return rows.filter((entry) => !seen.has(entry.id) && seen.add(entry.id));
}

function junctionRow(data: CatalogData, junction: string): StepRow {
  const from = junctionFrom(data, junction);
  return row(`junction:${junction}`, say("junctionTitle", { junction }), {
    detail: from === null ? [] : parts(say("onPlanet", { planet: from })),
    wikiTitle: junction,
  });
}

const spineQuests = new WeakMap<CatalogData, ReadonlyMap<string, string>>();

function questNames(data: CatalogData): ReadonlyMap<string, string> {
  let names = spineQuests.get(data);
  if (!names) {
    const map = new Map<string, string>();
    for (const quest of [...data.spine.arcs.flatMap((arc) => arc.quests), ...data.spine.modes]) {
      map.set(quest.name, quest.name);
      for (const part of quest.parts) map.set(part, quest.name);
    }
    names = map;
    spineQuests.set(data, names);
  }
  return names;
}

function questPage(data: CatalogData, name: string): string {
  const quests = [...data.spine.arcs.flatMap((arc) => arc.quests), ...data.spine.modes];
  return quests.find((quest) => quest.name === name)?.wikiTitle ?? name;
}

function knownQuests(data: CatalogData, quests: readonly string[]): string[] {
  const names = questNames(data);
  return [...new Set(quests.flatMap((quest) => names.get(quest) ?? []))];
}

function questRowsFor(data: CatalogData, quests: readonly string[]): StepRow[] {
  return questsBefore(data.spine, knownQuests(data, quests)).flatMap((quest) => [
    ...questNeeds(data.spine, quest).junctions.map((junction) => junctionRow(data, junction)),
    row(`quest:${quest}`, say("questTitle", { quest }), {
      detail: parts(say("questDetail")),
      wikiTitle: questPage(data, quest),
    }),
  ]);
}

function requirementRows(
  data: CatalogData,
  requirements: readonly Requirement[],
  item: string,
): StepRow[] {
  const out: StepRow[] = [];
  const named = requirements.filter((one) => one.kind === "quest").map((one) => one.name);
  const junctions = named.filter((name) => JUNCTION.test(name));
  const quests = named.filter((name) => !JUNCTION.test(name));
  const known = questNames(data);
  out.push(...questRowsFor(data, quests));
  out.push(...junctions.map((junction) => junctionRow(data, junction)));
  for (const node of quests.filter((name) => !known.has(name))) {
    const found = data.wiki.nodes.find((one) => one.name === node);
    if (!found) continue;
    out.push(
      row(`node:${node}`, say("playTitle", { node }), {
        wikiTitle: playedPage({ node, mission: found.type, boss: found.boss, caches: false }),
      }),
    );
  }
  for (const one of requirements) {
    if (one.kind === "mastery" && one.rank !== null) {
      out.push(...masteryRows(one.rank, undefined));
    }
    if (one.kind === "resource") {
      out.push(
        row(`acquire:${one.name}`, say("acquireTitle", { name: one.name, count: one.rank ?? 1 }), {
          prose: lead(one.name),
          wikiTitle: one.name,
          thing: one.name,
        }),
      );
    }
    if (one.kind === "intrinsics") {
      out.push(
        row(`intrinsics:${one.rank ?? 0}`, say("intrinsicsTitle", { rank: one.rank }), {
          detail: parts(say("intrinsicsDetail")),
          wikiTitle: INTRINSICS_WIKI,
        }),
      );
    }
    if (one.kind === "nemesis") {
      out.push(
        row(`nemesis:${one.name}`, say("nemesisTitle", { name: one.name }), {
          detail: parts(say("nemesisDetail")),
          wikiTitle: one.name,
        }),
      );
    }
    if (one.kind === "clan") {
      out.push(
        row(`clan:${one.name}`, say("clanTitle"), {
          detail: parts(say("clanDetail", { item, lab: one.name })),
          wikiTitle: CLAN_WIKI,
        }),
      );
    }
    if (one.kind === "rank" && one.label !== null) {
      out.push(
        row(`rank:${one.name}`, say("rankTitle", { rank: one.label, vendor: one.name }), {
          detail: parts(say("rankDetail", { rank: one.label, vendor: one.name })),
          wikiTitle: one.name,
        }),
      );
    }
  }
  return out;
}

function reachRows(data: CatalogData, places: readonly string[]): StepRow[] {
  return places.map((place) => {
    const junction = junctionTo(data.wiki, place);
    return row(`place:${place}`, say("reachTitle", { place }), {
      detail: junction
        ? parts(say("junctionDetail", { junction: junction.name, from: junction.from }))
        : openingDetail(data.openings.get(place)),
      wikiTitle: junction?.name ?? placePage(place),
    });
  });
}

function openingDetail(opening: Opening | undefined): Part[] {
  if (!opening) return [];
  if (opening.quest !== null) return parts(say("openedByDetail", { quest: opening.quest }));
  if (opening.after !== null) return parts(say("openedAfterDetail", { place: opening.after }));
  return parts(say("firstPlanetDetail"));
}

function partTitle(part: ResolvedPart): Phrase {
  return say("partTitle", { part: part.main ? MAIN_PART : part.name, count: part.count });
}

function partSection(part: ResolvedPart): Phrase {
  return say("partSection", { part: part.main ? MAIN_PART : part.name, count: part.count });
}

const resourceImages = new WeakMap<CatalogData, Map<string, string | null>>();
const arsenalImages = new WeakMap<CatalogData, Map<string, string | null>>();

function resourceImage(data: CatalogData, name: string): string | null {
  let images = resourceImages.get(data);
  if (!images) {
    images = new Map();
    for (const entry of data.resources) {
      if (entry.imageUrl && !images.has(entry.name)) images.set(entry.name, entry.imageUrl);
    }
    resourceImages.set(data, images);
  }
  return images.get(name) ?? null;
}

function arsenalImage(data: CatalogData, name: string): string | null {
  let images = arsenalImages.get(data);
  if (!images) {
    images = new Map(data.arsenal.map((entry) => [entry.name, entry.imageUrl]));
    arsenalImages.set(data, images);
  }
  return images.get(name) ?? null;
}

function partImage(data: CatalogData, name: string): string | null {
  for (const item of data.arsenal) {
    if (!name.startsWith(`${item.name} `)) continue;
    const part = name.slice(item.name.length + 1);
    const art = item.recipe?.parts.find((one) => one.name === part)?.imageUrl;
    if (art) return art;
  }
  return null;
}

function thingImage(data: CatalogData, name: string): string | null {
  if (name === MAIN_PART) return BLUEPRINT_ART;
  const wiki = data.wiki.resources.get(name)?.image;
  return (
    findCollectible(data, name)?.imageUrl ??
    resourceImage(data, name) ??
    arsenalImage(data, name) ??
    partImage(data, name) ??
    (wiki ? wikiFileUrl(wiki) : null)
  );
}

function gearFacts(
  data: CatalogData,
  reader: Reader,
  name: string,
): Pick<StepRow, "detail" | "brief" | "prose"> {
  const curated = curatedFor(data.curated, name, null);
  if (curated.length > 0) {
    const facts = curated.map((source) => curatedFacts(data, reader, source, name));
    const [first, ...rest] = facts;
    return {
      detail: parts(
        first?.detail,
        rest.length > 0
          ? say("otherWays", { ways: rest.map((one) => ({ title: one.title, brief: one.brief })) })
          : null,
      ),
      brief: first?.brief ?? [],
      prose: null,
    };
  }
  const offers = data.wiki.vendors.flatMap((vendor) =>
    vendor.offers
      .filter((offer) => sameName(offer.item, name) || sameName(offer.item, `${name} Blueprint`))
      .map((offer) => ({ vendor, offer })),
  );
  offers.sort(
    (a, b) => Number(a.vendor.currency === PLATINUM) - Number(b.vendor.currency === PLATINUM),
  );
  const sold = offers[0];
  if (sold) {
    return {
      detail: parts(
        say("vendorDetail", {
          vendor: sold.vendor.name,
          place: sold.vendor.place,
          count: sold.offer.count,
          cost: sold.offer.cost,
          currency: sold.vendor.currency,
          rank: sold.offer.rank,
          quest: sold.offer.quest,
        }),
      ),
      brief: parts(
        say("vendorBrief", {
          vendor: sold.vendor.name,
          cost: sold.offer.cost,
          currency: sold.vendor.currency,
          rank: sold.offer.rank,
        }),
      ),
      prose: null,
    };
  }
  const research = researchFor(data.wiki, name);
  if (research?.lab) {
    return {
      detail: parts(say("researchDetail", { lab: research.lab })),
      brief: parts(research.lab),
      prose: null,
    };
  }
  const drop = rewardRoutes(data.rewards, name)[0];
  if (drop) {
    const value = odds(drop.rotation, drop.stage, drop.chance);
    return {
      detail: parts(say("dropDetail", { place: drop.place, node: drop.node }), oddsDetail(value)),
      brief: parts(oddsBrief(value)),
      prose: null,
    };
  }
  return { detail: [], brief: [], prose: acquisition(name) };
}

function gearRow(
  data: CatalogData,
  reader: Reader,
  id: string,
  title: Phrase,
  name: string,
  count = 1,
  optional = false,
): StepRow {
  return row(id, title, {
    ...gearFacts(data, reader, name),
    wikiTitle: name,
    imageUrl: thingImage(data, name),
    thing: name,
    gear: { name, count },
    optional,
  });
}

interface GearTotals {
  required: Map<string, number>;
  requiredCredits: number;
  optional: Map<string, number>;
  optionalCredits: number;
}

function gearTotals(data: CatalogData, sections: readonly StepSection[]): GearTotals | null {
  const totals: GearTotals = {
    required: new Map(),
    requiredCredits: 0,
    optional: new Map(),
    optionalCredits: 0,
  };
  const seen = new Set<string>();
  for (const used of sections.flatMap((one) => one.groups.flatMap((group) => group.rows))) {
    if (used.gear === null || seen.has(used.gear.name)) continue;
    const recipe = data.gear.get(used.gear.name) ?? null;
    if (recipe === null) continue;
    seen.add(used.gear.name);
    const { count } = used.gear;
    const into = used.optional ? totals.optional : totals.required;
    for (const one of recipe.ingredients) {
      into.set(one.name, (into.get(one.name) ?? 0) + one.count * count);
    }
    const credits = (recipe.credits ?? 0) * count;
    if (used.optional) totals.optionalCredits += credits;
    else totals.requiredCredits += credits;
  }
  return seen.size === 0 ? null : totals;
}

function creditsRow(data: CatalogData, id: string, credits: number, optional: boolean): StepRow {
  return row(id, say("creditsTitle", { credits }), {
    detail: parts(say("creditsDetail")),
    wikiTitle: CREDITS,
    imageUrl: data.vendorArt[CREDITS] ?? null,
    thing: CREDITS,
    optional,
  });
}

function gearRows(
  data: CatalogData,
  counts: ReadonlyMap<string, number>,
  credits: number,
  optional: boolean,
): StepRow[] {
  const prefix = optional ? "optional" : "resource";
  const resources = data.wiki.resources;
  const rows = [...counts]
    .map(([name, count]) => ({ name, count, fact: resources.get(name) }))
    .sort((a, b) => rarityRank(a.fact?.rarity ?? null) - rarityRank(b.fact?.rarity ?? null))
    .map((one) => ({ ...one, detail: resourceFacts(data, one.name, one.fact) }))
    .map((one) =>
      row(`${prefix}:${one.name}`, say("resourceTitle", { name: one.name, count: one.count }), {
        detail: one.detail,
        prose: one.detail.length > 0 ? null : acquisition(one.name),
        wikiTitle: one.fact?.link ?? one.name,
        imageUrl: thingImage(data, one.name),
        thing: one.name,
        optional,
      }),
    );
  if (credits > 0) {
    rows.push(creditsRow(data, optional ? "optional:credits" : "credits", credits, optional));
  }
  return rows;
}

function summed(data: CatalogData, groups: readonly StepGroup[], totals: GearTotals): StepGroup[] {
  const left = new Map(totals.required);
  let credits = totals.requiredCredits;
  const merged = groups.map((group) => ({
    ...group,
    rows: group.rows.map((one) => {
      if (one.title.say === "creditsTitle" && one.id === "credits" && credits > 0) {
        const total = one.title.credits + credits;
        credits = 0;
        return { ...one, title: say("creditsTitle", { credits: total }) };
      }
      const name = one.thing;
      if (one.title.say !== "resourceTitle" || name === null || !left.has(name)) return one;
      const more = left.get(name) ?? 0;
      left.delete(name);
      return { ...one, title: say("resourceTitle", { name, count: one.title.count + more }) };
    }),
  }));
  const extra = gearRows(data, left, credits, false);
  if (extra.length === 0) return merged;
  const last = merged.at(-1);
  if (!last) return [{ title: null, rows: extra }];
  const isCredits = (one: StepRow) => one.title.say === "creditsTitle";
  const rows = [...last.rows, ...extra];
  return [
    ...merged.slice(0, -1),
    { ...last, rows: [...rows.filter((one) => !isCredits(one)), ...rows.filter(isCredits)] },
  ];
}

function withGear(data: CatalogData, sections: StepSection[]): StepSection[] {
  const totals = gearTotals(data, sections);
  if (totals === null) return sections;
  const index = sections.findIndex((one) => one.id === "components");
  const existing = index === -1 ? [] : (sections[index]?.groups ?? []);
  const optional = gearRows(data, totals.optional, totals.optionalCredits, true);
  const groups = [
    ...summed(data, existing, totals),
    ...(optional.length > 0 ? [{ title: null, rows: optional }] : []),
  ];
  if (index === -1) {
    return [
      ...sections,
      {
        id: "components",
        title: say("sectionComponents"),
        imageUrl: null,
        checkable: true,
        groups,
      },
    ];
  }
  return sections.map((one, at) => (at === index ? { ...one, groups } : one));
}

function specificTo(
  data: CatalogData,
  name: string,
  location: string | null,
  places: readonly string[],
): boolean {
  if (location === null) return false;
  return places.some(
    (place) => location.includes(place) && !(data.regions[place] ?? []).includes(name),
  );
}

function componentsSection(data: CatalogData, found: Acquisition): StepSection | null {
  const here: StepRow[] = [];
  const elsewhere: StepRow[] = [];

  const resources = [...found.totals.resources].sort(
    (a, b) => rarityRank(a.rarity) - rarityRank(b.rarity),
  );
  for (const tally of resources) {
    if (arsenalImage(data, tally.name) !== null) {
      elsewhere.push(
        row(`weapon:${tally.name}`, say("weaponTitle", { name: tally.name, count: tally.count }), {
          detail: parts(say("weaponDetail")),
          wikiTitle: tally.name,
          imageUrl: arsenalImage(data, tally.name),
          thing: tally.name,
        }),
      );
      continue;
    }
    const detail = resourceFacts(data, tally.name, tally);
    const entry = row(
      `resource:${tally.name}`,
      say("resourceTitle", { name: tally.name, count: tally.count }),
      {
        detail,
        prose: detail.length > 0 ? null : acquisition(tally.name),
        wikiTitle: tally.link,
        imageUrl: thingImage(data, tally.name),
        thing: tally.name,
      },
    );
    (specificTo(data, tally.name, tally.location, found.places) ? here : elsewhere).push(entry);
  }

  for (const weapon of found.totals.consumes) {
    elsewhere.push(
      row(`weapon:${weapon.name}`, say("weaponTitle", { name: weapon.name, count: weapon.count }), {
        detail: parts(say("weaponDetail")),
        wikiTitle: weapon.name,
        imageUrl: arsenalImage(data, weapon.name),
        thing: weapon.name,
      }),
    );
  }

  const currencies = new Map<string, { cost: number; vendor: string }>();
  for (const part of found.parts) {
    const route = part.routes[0];
    if (route?.kind !== "vendor" || route.cost === null || route.currency === null) continue;
    if (route.currency === PLATINUM) continue;
    const key = route.currency === "Standing" ? `Standing:${route.vendor}` : route.currency;
    const known = currencies.get(key);
    currencies.set(key, { cost: (known?.cost ?? 0) + route.cost, vendor: route.vendor });
  }
  for (const [key, { cost, vendor }] of currencies) {
    const currency = key.startsWith("Standing:") ? "Standing" : key;
    elsewhere.push(
      row(`currency:${key}`, say("currencyTitle", { cost, currency, vendor }), {
        ...currencyFacts(data, currency, vendor),
        where: currency === "Standing" ? [] : [vendor],
        wikiTitle: currency === "Standing" ? vendor : currency,
        imageUrl:
          currency === "Standing"
            ? (data.vendorArt[vendor] ?? null)
            : (thingImage(data, currency) ?? data.vendorArt[currency] ?? null),
        thing: currency === "Standing" ? null : currency,
      }),
    );
  }

  if (found.totals.credits !== null && found.totals.credits > 0) {
    elsewhere.push(
      row("credits", say("creditsTitle", { credits: found.totals.credits }), {
        detail: parts(say("creditsDetail")),
        wikiTitle: CREDITS,
        imageUrl: data.vendorArt[CREDITS] ?? null,
        thing: CREDITS,
      }),
    );
  }

  const groups = [
    { title: say("groupHere", { places: found.places }), rows: here },
    { title: here.length > 0 ? say("groupElsewhere") : null, rows: elsewhere },
  ].filter((group) => group.rows.length > 0);
  if (groups.length === 0) return null;
  return {
    id: "components",
    title: say("sectionComponents"),
    imageUrl: null,
    checkable: true,
    groups,
  };
}

function currencyFacts(
  data: CatalogData,
  currency: string,
  vendor: string,
): Pick<StepRow, "detail" | "prose"> {
  if (currency === "Standing") {
    return { detail: parts(say("standingDetail", { vendor })), prose: lead(vendor) };
  }
  if (currency === DUCATS) return { detail: parts(say("ducatsDetail")), prose: null };
  const fact = data.wiki.resources.get(currency);
  const detail = resourceFacts(data, currency, fact);
  return { detail, prose: detail.length > 0 ? null : acquisition(currency) };
}

function slotRow(kind: SlotKind): StepRow {
  return row("slot", say("slotTitle", { kind }), {
    detail: parts(say("slotDetail")),
    wikiTitle: slotWiki(kind),
  });
}

function adversaryPrerequisites(data: CatalogData, system: AdversarySystem): StepRow[] {
  const rows: StepRow[] = [];
  if (system.hound) rows.push(slotRow("Companion"));
  rows.push(
    ...questRowsFor(
      data,
      system.railjack ? [...system.quests, data.requirements.railjack.quest] : system.quests,
    ),
  );
  if (system.railjack) {
    rows.push(
      row("railjack", say("railjackTitle"), {
        prose: lead(RAILJACK_WIKI),
        wikiTitle: RAILJACK_WIKI,
      }),
    );
  }
  if (system.intrinsics) {
    rows.push(
      row(
        `intrinsics:${system.intrinsics.rank}`,
        say("intrinsicsTitle", { rank: system.intrinsics.rank }),
        {
          detail: parts(say("confrontationDetail", { place: system.intrinsics.place })),
          wikiTitle: INTRINSICS_WIKI,
        },
      ),
    );
  }
  if (system.hound) {
    const { hub } = data.requirements.hound;
    rows.push(
      row(`hub:${hub}`, say("unlockTitle", { hub }), {
        prose: lead(hub),
        wikiTitle: hub,
      }),
    );
  }
  return rows;
}

function adversarySteps(data: CatalogData, system: AdversarySystem, item: string): StepRow[] {
  const foe = sourceArt(data, system.name);
  const rows = [
    row("find", say("findTitle", { larva: system.larva ?? system.name }), {
      detail: parts(system.encounter),
      wikiTitle: system.larva ?? system.page,
      imageUrl: sourceArt(data, system.larva ?? system.name),
    }),
    row("vanquish", say("vanquishTitle", { adversary: system.name }), {
      detail: parts(system.create),
      prose: system.hound ? null : acquisition(item),
      wikiTitle: system.page,
      imageUrl: foe,
    }),
  ];
  if (system.trade) {
    rows.push(
      row("trade", say("tradeTitle", { adversary: system.name }), {
        detail: parts(system.trade),
        wikiTitle: system.page,
        imageUrl: foe,
      }),
    );
  }
  if (system.hound) {
    rows.push(
      row("hound", say("houndTitle"), {
        detail: parts(say("houndDetail")),
        prose: acquisition(item),
        wikiTitle: HOUND_WIKI,
      }),
    );
  }
  return rows;
}

function sonOffers(data: CatalogData, word: string): { rank: string | null; cost: number | null } {
  const son = data.wiki.vendors.find((vendor) => vendor.name === SON);
  const offers = (son?.offers ?? [])
    .filter((offer) => offer.item.endsWith(`${word} Blueprint`) && offer.cost !== null)
    .sort((a, b) => (a.cost ?? 0) - (b.cost ?? 0));
  return { rank: offers[0]?.rank ?? null, cost: offers[0]?.cost ?? null };
}

function curatedSource(data: CatalogData, item: string): string[] {
  const from = data.acquisition.find((entry) => entry.item === item)?.from ?? null;
  return from === null || from === data.requirements.kubrow.egg ? [] : [from];
}

function companionPrerequisites(
  data: CatalogData,
  reader: Reader,
  system: CompanionSystem,
  item: string,
): StepRow[] {
  const gear = (id: string, name: string, count = 1) =>
    gearRow(data, reader, id, say("acquireTitle", { name, count }), name, count);
  const { incubator, kubrow, kavat, vasca, son } = data.requirements;
  const codes = data.wiki.rules.kavatCodes[item];
  const rows = [slotRow("Companion")];
  switch (system.mechanism) {
    case "kubrow":
      rows.push(
        ...questRowsFor(data, [incubator.quest]),
        gear("egg", kubrow.egg),
        ...curatedSource(data, item).map((from) => gear(`from:${from}`, from)),
        gear("core", incubator.core),
      );
      break;
    case "kavat":
      rows.push(
        ...questRowsFor(data, [incubator.quest]),
        gear("segment", kavat.segment),
        ...(codes === undefined ? [] : [gear("codes", kavat.code, codes)]),
        gear("core", incubator.core),
      );
      break;
    case "vasca":
      rows.push(
        row("kavat", say("existingKavatTitle"), {
          detail: parts(say("existingKavatDetail")),
          wikiTitle: KAVAT_WIKI,
        }),
        gear("template", incubator.template, vasca.templates),
      );
      break;
    case "son":
      rows.push(...questRowsFor(data, vendorGates(data.curated, SON)), gear("tranq", son.rifle));
      break;
  }
  return rows;
}

function lureRow(data: CatalogData, reader: Reader, lure: string | null): StepRow[] {
  return lure === null
    ? []
    : [gearRow(data, reader, "lure", say("lureTitle", { lure }), lure, 1, true)];
}

function companionSteps(
  data: CatalogData,
  reader: Reader,
  system: CompanionSystem,
  item: string,
): StepRow[] {
  const { template, upgrade } = data.requirements.incubator;
  switch (system.mechanism) {
    case "kubrow":
    case "kavat":
      return [
        gearRow(data, reader, "template", say("addTitle", { name: template }), template, 1, true),
        gearRow(data, reader, "nutrio", say("addTitle", { name: upgrade }), upgrade, 1, true),
        row("incubate", say("useIncubatorTitle"), {
          detail: parts(
            curatedSource(data, item).length > 0
              ? say("cystIncubateDetail")
              : say("incubateDetail", { item, templates: data.requirements.incubator.templates }),
          ),
          wikiTitle: INCUBATOR_WIKI,
        }),
      ];
    case "vasca":
      return [
        row("infect", say("infectTitle"), {
          detail: parts(say("infectDetail")),
          wikiTitle: INFECT_WIKI,
        }),
        ...lureRow(data, reader, system.lure),
        row("imprint", say("imprintTitle"), {
          detail: parts(say("imprintDetail")),
          wikiTitle: template,
        }),
        row("again", say("secondImprintTitle"), {
          detail: parts(
            say("secondImprintDetail", { imprints: data.requirements.vasca.templates }),
          ),
          wikiTitle: item,
        }),
        row("breed", say("breedTitle", { item }), {
          detail: parts(say("breedDetail")),
          wikiTitle: INCUBATOR_WIKI,
        }),
      ];
    case "son": {
      const mutagen = sonOffers(data, MUTAGEN);
      const antigen = sonOffers(data, ANTIGEN);
      return [
        row("son", say("visitSonTitle"), {
          detail: parts(say("sonDetail")),
          where: [data.requirements.son.place],
          prose: lead(SON_WIKI),
          wikiTitle: SON_WIKI,
        }),
        ...lureRow(data, reader, system.lure),
        row("capture", say("captureTitle"), {
          detail: parts(say("captureDetail", { species: system.species })),
          wikiTitle: CONSERVATION_WIKI,
        }),
        row("mutagen", say("mutagenTitle"), {
          detail: parts(say("sonPartsDetail", mutagen)),
          wikiTitle: system.species,
        }),
        row("antigen", say("antigenTitle"), {
          detail: parts(say("sonPartsDetail", antigen)),
          wikiTitle: system.species,
        }),
        row("return", say("returnTitle"), {
          detail: parts(say("returnDetail", { species: system.species })),
          wikiTitle: system.species,
        }),
        row("gild", say("gildTitle"), {
          detail: parts(say("gildDetail", { rank: data.wiki.rules.gildRank })),
          wikiTitle: GILD_WIKI,
          optional: true,
        }),
      ];
    }
  }
}

function systemPrerequisites(
  data: CatalogData,
  reader: Reader,
  system: AcquisitionSystem,
  item: string,
): StepRow[] {
  if (system.kind === "adversary") return adversaryPrerequisites(data, system);
  if (system.kind === "companion") return companionPrerequisites(data, reader, system, item);
  if (system.kind === "baro") {
    return [row("relay", say("relayTitle"), { prose: lead(RELAY_WIKI), wikiTitle: RELAY_WIKI })];
  }
  return [];
}

function systemSteps(
  data: CatalogData,
  reader: Reader,
  system: AcquisitionSystem,
  item: string,
): StepRow[] {
  if (system.kind === "adversary") return adversarySteps(data, system, item);
  if (system.kind === "companion") return companionSteps(data, reader, system, item);
  if (system.kind === "baro") {
    return [
      row("baro", say("baroTitle"), {
        detail: parts(say("baroDetail", { lastOffered: system.lastOffered })),
        wikiTitle: BARO_WIKI,
      }),
    ];
  }
  return [
    row("invasion", say("invasionTitle"), {
      detail: parts(say("invasionDetail", { missions: data.wiki.rules.invasionMissions })),
      prose: mechanics(INVASION_WIKI),
      wikiTitle: INVASION_WIKI,
    }),
  ];
}

function baroComponents(data: CatalogData, system: AcquisitionSystem): StepSection | null {
  if (system.kind !== "baro") return null;
  const rows: StepRow[] = [];
  if (system.ducats !== null) {
    rows.push(
      row(`currency:${DUCATS}`, say("ducatsTitle", { ducats: system.ducats }), {
        detail: parts(say("ducatsDetail")),
        wikiTitle: DUCATS,
        imageUrl: thingImage(data, DUCATS),
        thing: DUCATS,
      }),
    );
  }
  if (system.credits !== null) {
    rows.push(
      row("credits", say("creditsTitle", { credits: system.credits }), {
        detail: parts(say("creditsDetail")),
        wikiTitle: CREDITS,
        imageUrl: data.vendorArt[CREDITS] ?? null,
        thing: CREDITS,
      }),
    );
  }
  return rows.length === 0
    ? null
    : section("components", say("sectionComponents"), rows, { checkable: true });
}

function systemPlan(
  data: CatalogData,
  reader: Reader,
  item: Dossier["item"],
  found: Acquisition,
  system: AcquisitionSystem,
): StepPlan {
  const sections = [
    section(
      "prerequisites",
      say("sectionPrerequisites"),
      withoutRepeats([
        ...headRows(item, reader.masteryRank),
        ...systemPrerequisites(data, reader, system, item.name),
      ]),
    ),
    section("how", say("sectionAcquisition"), systemSteps(data, reader, system, item.name)),
  ];
  const components =
    system.kind === "baro" ? baroComponents(data, system) : componentsSection(data, found);
  if (components) sections.push(components);
  return { sections };
}

function ayaRow(data: CatalogData): StepRow {
  const best = rewardRoutes(data.rewards, AYA).find((route) => route.mission === BOUNTY);
  const place = best ? hubOf(data.wiki, best.place, best.node) : null;
  return row("aya", say("ayaTitle"), {
    detail: best && place !== null ? parts(say("ayaDetail", { place, chance: best.chance })) : [],
    brief: best && place !== null ? parts(say("ayaBrief", { place, chance: best.chance })) : [],
    wikiTitle: AYA,
    imageUrl: thingImage(data, AYA),
    thing: AYA,
  });
}

function resurgenceRows(
  data: CatalogData,
  item: string,
  part: ResolvedPart,
  varzia: VarziaStock | null,
): StepRow[] {
  if (varzia === null) return [];
  const byUnique = new Map([...data.relics.values()].map((relic) => [relic.uniqueName, relic]));
  const wanted = part.main ? [MAIN_PART] : [part.name, `${part.name} ${MAIN_PART}`];
  const rows: StepRow[] = [];
  for (const offer of varzia.offers) {
    if (offer.aya === null) continue;
    const relic = byUnique.get(offer.uniqueName);
    if (!relic) continue;
    const drop = data.wiki.relics
      .get(relic.name)
      ?.drops.find(
        (one) => sameName(one.item, item) && wanted.some((name) => sameName(one.part, name)),
      );
    if (!drop) continue;
    const chances = data.wiki.rules.relicOdds[drop.rarity] ?? null;
    rows.push(
      row(`resurgence:${relic.name}`, say("resurgenceRelicTitle", { relic: relic.name }), {
        detail: parts(
          say("resurgenceRelicDetail", {
            aya: offer.aya,
            rarity: drop.rarity,
            intact: chances?.intact ?? null,
            radiant: chances?.radiant ?? null,
          }),
        ),
        brief: parts(say("ayaPrice", { aya: offer.aya }), drop.rarity),
        wikiTitle: relic.name,
        imageUrl: relic.imageUrl,
        thing: relic.name,
      }),
    );
  }
  return rows;
}

function vaultedPlan(
  data: CatalogData,
  reader: Reader,
  view: Dossier,
  found: Acquisition,
): StepPlan {
  const item = view.item;
  const varzia = reader.varzia ?? null;
  const whole = varzia?.offers.find((offer) => offer.uniqueName === item.uniqueName) ?? null;
  const images = new Map(view.parts.map((part) => [part.name, part.imageUrl]));
  const expiry = varzia?.expiry ?? null;

  const status = row("vaulted", say("vaultedTitle"), {
    detail: parts(
      whole === null
        ? say("vaultedDetail", { item: item.name })
        : say("resurgenceDetail", { item: item.name, expiry }),
    ),
    brief: parts(whole === null ? say("vaultedBrief") : say("resurgenceBrief", { expiry })),
    wikiTitle: VAULT_WIKI,
  });
  const location = varzia?.location ?? null;
  const steps = [
    ayaRow(data),
    row("varzia", say("varziaTitle"), {
      detail: parts(say("varziaDetail", { location, expiry })),
      brief:
        location === null && expiry === null ? [] : parts(say("varziaBrief", { location, expiry })),
      wikiTitle: VARZIA_WIKI,
    }),
  ];
  if (whole?.regalAya !== null && whole?.regalAya !== undefined) {
    steps.push(
      row("whole", say("wholeTitle", { item: item.name }), {
        detail: parts(say("wholeDetail", { regalAya: whole.regalAya })),
        brief: parts(say("wholeBrief", { regalAya: whole.regalAya })),
        wikiTitle: AYA,
      }),
    );
  }

  const sections = [
    section("prerequisites", say("sectionPrerequisites"), [
      ...headRows(item, reader.masteryRank),
      status,
    ]),
    section("how", say("sectionHowToGet"), steps),
    ...found.parts.map((part) => {
      const resurgence = resurgenceRows(data, item.name, part, varzia);
      const rows = [...resurgence, ...alternativeRows(data, reader, part, false)]
        .slice(0, Math.max(ALTERNATIVES_SHOWN, resurgence.length))
        .map((one, index) => ({ ...one, alternative: index > 0 }));
      return section(`part:${part.name}`, partSection(part), rows, {
        imageUrl: images.get(part.name) ?? null,
      });
    }),
  ];
  const components = componentsSection(data, found);
  if (components) sections.push(components);
  return { sections };
}

const QUEST_ROW = "quest:";
const PLACE_ROW = "place:";
const JUNCTION_ROW = "junction:";
const PREREQUISITES = "prerequisites";

interface Settled {
  quests: Set<string>;
  junctions: Set<string>;
}

function settled(data: CatalogData, done: ReadonlySet<string>): Settled {
  const quests = new Set(questsBefore(data.spine, [...done]));
  const junctions = new Set(
    [...quests].flatMap((quest) => questNeeds(data.spine, quest).junctions),
  );
  return { quests, junctions };
}

function pending(entry: StepRow, past: Settled): boolean {
  if (entry.id.startsWith(QUEST_ROW)) return !past.quests.has(entry.id.slice(QUEST_ROW.length));
  if (entry.id.startsWith(JUNCTION_ROW))
    return !past.junctions.has(entry.id.slice(JUNCTION_ROW.length));
  return true;
}

interface Linking {
  self: string;
  masteryReq: number;
  masteryRank: number | undefined;
  done: ReadonlySet<string>;
}

const QUESTS_ROW = "quests:";
const JUNCTIONS_ROW = "junctions:";
const PLACES_ROW = "places:";
const PLACES_WIKI = "Star Chart";
const QUESTS_WIKI = "Quests";
const JUNCTIONS_WIKI = "Junction";
const LIST_SEPARATOR = "|";

function questsRow(names: readonly string[]): StepRow {
  return row(
    `${QUESTS_ROW}${names.join(LIST_SEPARATOR)}`,
    say("questsTitle", { count: names.length }),
    {
      detail: parts(say("questsDetail", { quests: [...names] })),
      wikiTitle: QUESTS_WIKI,
    },
  );
}

function junctionsRow(data: CatalogData, names: readonly string[]): StepRow {
  return row(
    `${JUNCTIONS_ROW}${names.join(LIST_SEPARATOR)}`,
    say("junctionsTitle", { count: names.length }),
    {
      detail: parts(
        say("junctionsDetail", {
          junctions: names.map((junction) => ({ junction, from: junctionFrom(data, junction) })),
        }),
      ),
      wikiTitle: JUNCTIONS_WIKI,
    },
  );
}

function gathered(data: CatalogData, rows: readonly StepRow[]): StepRow[] {
  const quests = rows.filter((one) => one.id.startsWith(QUEST_ROW));
  const junctions = rows.filter((one) => one.id.startsWith(JUNCTION_ROW));
  const junctionNames = junctions.map((one) => one.id.slice(JUNCTION_ROW.length));
  const cleared = new Set(junctionNames);
  const out: StepRow[] = [];
  for (const one of rows) {
    if (one.id.startsWith(PLACE_ROW) && cleared.has(`${one.id.slice(PLACE_ROW.length)} Junction`)) {
      continue;
    }
    if (quests.length > 1 && one.id.startsWith(QUEST_ROW)) {
      if (one === quests[0]) out.push(questsRow(quests.map((q) => q.id.slice(QUEST_ROW.length))));
      continue;
    }
    if (junctions.length > 1 && one.id.startsWith(JUNCTION_ROW)) {
      if (one === junctions[0]) out.push(junctionsRow(data, junctionNames));
      continue;
    }
    out.push(one);
  }
  const places = out.filter((one) => one.id.startsWith(PLACE_ROW));
  if (places.length < 2) return out;
  return out.flatMap((one) => {
    if (!one.id.startsWith(PLACE_ROW)) return [one];
    return one === places[0]
      ? [
          placesRow(
            data,
            places.map((place) => place.id.slice(PLACE_ROW.length)),
          ),
        ]
      : [];
  });
}

function placesRow(data: CatalogData, names: readonly string[]): StepRow {
  return row(
    `${PLACES_ROW}${names.join(LIST_SEPARATOR)}`,
    say("placesTitle", { count: names.length }),
    {
      detail: parts(
        say("placesDetail", {
          places: names.map((place) => {
            const junction = junctionTo(data.wiki, place);
            return { place, junction: junction?.name ?? null, from: junction?.from ?? null };
          }),
        }),
      ),
      wikiTitle: PLACES_WIKI,
    },
  );
}

function prerequisitesRead(data: CatalogData, rows: StepRow[], linking: Linking): StepRow[] {
  const past = settled(data, linking.done);
  const asked = rows.flatMap((one) =>
    one.id === MASTERY_ROW && one.title.say === "masteryTitle" ? [one.title.rank] : [],
  );
  const kept = withoutRepeats(rows).filter((one) => one.id !== MASTERY_ROW);
  const left = kept.filter((one) => pending(one, past));
  const met = kept.filter((one) => !pending(one, past));
  const questMastery = left
    .filter((one) => one.id.startsWith(QUEST_ROW))
    .map((one) => questNeeds(data.spine, one.id.slice(QUEST_ROW.length)).mastery);
  const needed = Math.max(linking.masteryReq, ...questMastery, ...asked);
  return [
    ...masteryRows(needed, linking.masteryRank),
    ...gathered(data, met).map((one) => ({ ...one, done: true })),
    ...gathered(data, left),
  ];
}

function linked(data: CatalogData, plan: StepPlan, linking: Linking): StepPlan {
  const own = (thing: string | null) =>
    thing !== null && thing !== linking.self && isCatalogued(data, thing) ? thing : null;
  return {
    sections: plan.sections
      .map((entry) => ({
        ...entry,
        groups: entry.groups.map((group) => {
          const rows =
            entry.id === PREREQUISITES ? prerequisitesRead(data, group.rows, linking) : group.rows;
          return { ...group, rows: rows.map((one) => ({ ...one, thing: own(one.thing) })) };
        }),
      }))
      .filter((entry) => entry.groups.some((group) => group.rows.length > 0)),
  };
}

export function stepPlan(data: CatalogData, view: Dossier, reader: Reader): StepPlan {
  const plan = itemPlan(data, reader, view);
  return linked(
    data,
    { sections: withGear(data, plan.sections) },
    {
      self: view.item.name,
      masteryReq: view.item.masteryReq,
      masteryRank: reader.masteryRank,
      done: reader.done ?? new Set(),
    },
  );
}

export function collectibleStepPlan(
  data: CatalogData,
  view: CollectibleView,
  reader: Reader,
): StepPlan {
  return linked(data, collectiblePlan(data, reader, view), {
    self: view.collectible.name,
    masteryReq: 0,
    masteryRank: reader.masteryRank,
    done: reader.done ?? new Set(),
  });
}

function itemPlan(data: CatalogData, reader: Reader, view: Dossier): StepPlan {
  const item = view.item;
  const found = resolveAcquisition(data, item);
  if (found.system?.kind === "vaulted") return vaultedPlan(data, reader, view, found);
  if (found.system) return systemPlan(data, reader, item, found, found.system);
  const images = new Map(view.parts.map((part) => [part.name, part.imageUrl]));
  const main = found.parts.find((part) => part.main) ?? null;
  const mainRoute = main?.routes[0] ?? null;
  const others = found.parts.filter((part) => !part.main);
  const shape = found.layout.parts;
  const buyFirst =
    mainRoute !== null && found.layout.blueprint === "apart" && BUY_FIRST.has(mainRoute.kind);

  const prerequisites = [
    ...headRows(item, reader.masteryRank),
    ...requirementRows(data, found.prerequisites, item.name),
    ...reachRows(data, found.places),
  ];
  if (buyFirst && mainRoute) {
    prerequisites.push({
      ...routeRow(data, reader, "buy", mainRoute),
      title: say("buyTitle", { item: item.name }),
      imageUrl: images.get(MAIN_PART) ?? null,
    });
  }

  const sections: StepSection[] = [
    section("prerequisites", say("sectionPrerequisites"), prerequisites),
  ];

  const listed = found.parts.filter((part) => !(part.main && buyFirst));
  const sharedRoute = others[0]?.routes[0] ?? null;

  if (shape === "none" || shape === "unknown" || found.scenario === "no-recipe") {
    const routes = shape === "unknown" ? [] : (found.parts[0]?.routes ?? []);
    const [only, ...rest] = waysListed(routes);
    sections.push(
      section("how", say("sectionHowToGet"), [
        only
          ? only.kind === "vendor"
            ? { ...howRow(data, reader, only), detail: routeDetail(data, reader, only) }
            : howRow(data, reader, only)
          : row("how", say("noRouteTitle"), {
              prose: acquisition(item.name),
              wikiTitle: item.name,
            }),
        ...rest.map((route, index) => ({
          ...routeRow(data, reader, `how:${index}`, route),
          alternative: true,
        })),
      ]),
    );
  } else if (shape === "one-source" && sharedRoute) {
    sections.push(section("how", say("sectionHowToGet"), [howRow(data, reader, sharedRoute)]));
    sections.push(
      section(
        "blueprints",
        say("sectionBlueprints"),
        listed.map((part) => {
          const route = part.routes[0];
          return row(`part:${part.name}`, partTitle(part), {
            detail: !route
              ? parts(say("partsUnknown"))
              : route.kind === "research"
                ? parts(say("partResearchedDetail", { lab: route.lab }))
                : routeDetail(data, reader, route),
            brief: route ? routeBrief(data, reader, route) : [],
            where: route ? routeRow(data, reader, `part:${part.name}`, route).where : [],
            ...(route && { route: routeRow(data, reader, `part:${part.name}`, route).title }),
            imageUrl: images.get(part.name) ?? null,
          });
        }),
      ),
    );
  } else {
    if (shape === "one-place" && sharedRoute?.kind === "bounty") {
      const hub = sharedHub(listed.map((part) => part.routes[0])) ?? sharedRoute.place;
      sections.push(
        section("how", say("sectionHowToGet"), [howRow(data, reader, { ...sharedRoute, hub })]),
      );
    }
    for (const part of byBestOdds(listed)) {
      const rows =
        part.routes.length === 0
          ? [row(`part:${part.name}:none`, say("partsUnknown"), { wikiTitle: item.name })]
          : alternativeRows(data, reader, part, true);
      sections.push(
        section(`part:${part.name}`, partSection(part), rows, {
          imageUrl: images.get(part.name) ?? null,
        }),
      );
    }
  }

  const components = componentsSection(data, found);
  if (components) sections.push(components);

  return { sections: sections.filter((entry) => entry.groups.some((g) => g.rows.length > 0)) };
}

const QUALIFIED = /\s*\([^)]*\)$/;
const REWARDS = / Rewards(?= \(|$)/;
const RELIC = / Relic$/;
const RANKED = ", ";

function baseOf(source: string): string {
  return source.replace(QUALIFIED, "").trim();
}

function sourceTitle(data: CatalogData, source: string): Phrase {
  const base = baseOf(source);
  if (RELIC.test(base)) {
    return say("openRelicTitle", { relic: base, vaulted: data.relics.get(base)?.vaulted ?? false });
  }
  if (base.includes(RANKED)) return say("vendorTitle", { vendor: base.split(RANKED)[0] ?? base });
  const kind = data.dropSources[base]?.kind ?? "enemy";
  if (kind === "activity") return say("playTitle", { node: source.replace(REWARDS, "") });
  if (kind === "object") return say("openTitle", { thing: base });
  return say("defeatTitle", { source });
}

function sourceArt(data: CatalogData, source: string): string | null {
  return data.curated.art.get(source) ?? data.dropSources[baseOf(source)]?.art ?? null;
}

function defeated(data: CatalogData, route: EnemyRoute): boolean {
  return (
    route.rotation === null && (data.dropSources[baseOf(route.source)]?.kind ?? ENEMY) === ENEMY
  );
}

function onSteelPath(data: CatalogData, route: Route | undefined): boolean {
  return route?.kind === "enemy" && data.dropSources[baseOf(route.source)]?.steelPath === true;
}

function unitOf(data: CatalogData, route: EnemyRoute): OddsUnit {
  return defeated(data, route) ? "kill" : "run";
}

function isFoe(data: CatalogData, route: Route): boolean {
  return route.kind === "enemy" && defeated(data, route);
}

function waysShown(data: CatalogData, routes: readonly Route[], room: number): Route[] {
  const shown = routes.slice(0, room);
  if (room < 2 || shown.some((route) => isFoe(data, route))) return shown;
  const foe = routes.find((route) => isFoe(data, route) && (chanceOf(route) ?? 0) >= ENEMY_FLOOR);
  return foe ? [...shown.slice(0, room - 1), foe] : shown;
}

const REGIONS_SHOWN = 3;

function collectibleRouteRows(
  data: CatalogData,
  reader: Reader,
  routes: readonly Route[],
  room: number,
) {
  const shown = waysShown(data, routes, room);
  const best = bestFlags(shown.map(chanceOf));
  return shown.map((route, index) => ({
    ...routeRow(data, reader, `route:${index}`, route),
    best: best[index] === true,
  }));
}

function regionRows(data: CatalogData, collectible: CollectibleView["collectible"]): StepRow[] {
  const fact = data.wiki.resources.get(collectible.name);
  return collectible.regions.slice(0, REGIONS_SHOWN).map((place, index) =>
    row(`region:${place}`, say("anyMissionTitle", { place }), {
      detail: (data.regions[place] ?? []).includes(collectible.name)
        ? parts(say("regionDetail", { rarity: fact?.rarity ?? null }))
        : [],
      brief: parts(place),
      prose: index === 0 ? lead(fact?.link ?? collectible.name) : null,
      wikiTitle: place,
      place,
    }),
  );
}

function foundRows(
  data: CatalogData,
  reader: Reader,
  collectible: CollectibleView["collectible"],
  routes: readonly Route[],
  room: number,
): StepRow[] {
  const regions = regionRows(data, collectible);
  const rows = [...regions, ...collectibleRouteRows(data, reader, routes, room - regions.length)];
  return rows.map((one, index) => ({ ...one, alternative: index > 0 }));
}

function relicRows(collectible: CollectibleView["collectible"]): StepRow[] {
  if (collectible.relic?.vaulted) {
    return [
      row("trade", say("tradePlayerTitle"), {
        detail: parts(say("relicVaulted")),
        prose: lead(TRADING_WIKI),
        wikiTitle: TRADING_WIKI,
      }),
    ];
  }
  return [
    row(`get:${collectible.name}`, say("noRouteTitle"), {
      detail: parts(say("relicStillDrops")),
      prose: acquisition(collectible.name),
      wikiTitle: collectible.name,
    }),
  ];
}

function blueprintRows(data: CatalogData, reader: Reader, name: string): StepRow[] {
  const route = blueprintRoutes(data, name)[0];
  if (!route) return [];
  if (route.kind === "market") {
    return [
      row("blueprint", say("marketTitle2", { blueprint: true }), {
        detail: routeDetail(data, reader, route),
        brief: routeBrief(data, reader, route),
        wikiTitle: MARKET_WIKI,
      }),
    ];
  }
  const base = routeRow(data, reader, "blueprint", route);
  return [
    route.kind === "research"
      ? base
      : { ...base, detail: parts(say("blueprintDropsDetail"), ...base.detail) },
  ];
}

function incarnonRows(data: CatalogData, reader: Reader, name: string): StepRow[] {
  const facts = data.wiki.incarnons.get(name);
  const status = circuitStatus(data.wiki.circuit, "steelPath", name, reader.now);
  const away = status?.weeksAway ?? null;
  const rows = [
    row("circuit", say("circuitModeTitle", { mode: "steelPath" }), {
      detail: parts(
        say("circuitWeeksDetail", { weeksAway: away, tiers: data.wiki.rules.incarnonTiers }),
      ),
      brief: away === null ? [] : parts(say("circuitBrief", { weeksAway: away })),
      prose: lead(CIRCUIT_WIKI),
      wikiTitle: CIRCUIT_WIKI,
    }),
  ];
  if (facts?.platinum !== null && facts?.platinum !== undefined) {
    rows.push(
      row("cavalero", say("vendorTitle", { vendor: CAVALERO }), {
        detail: parts(say("cavaleroDetail", { platinum: facts.platinum, now: away === 0 })),
        brief: parts(say("marketPriceBrief", { credits: null, platinum: facts.platinum })),
        wikiTitle: CAVALERO,
        alternative: true,
      }),
    );
  }
  return rows;
}

const PURCHASED = /^Purchased\b/;

function vendorByCurrency(data: CatalogData, currency: string): string | null {
  if (currency === STANDING) return null;
  return (
    data.wiki.vendors.find((vendor) => sameName(vendor.currency ?? "", currency))?.name ?? null
  );
}

function honoriaRows(
  data: CatalogData,
  collectible: CollectibleView["collectible"],
): { rows: StepRow[]; quests: string[] } {
  const honoria = collectible.honoria;
  if (!honoria) return { rows: [], quests: [] };
  const tag = honoria.tags.map((one) => data.wiki.honoriaTags.get(one)).find(Boolean) ?? null;
  const price = honoria.price.length > 0 ? say("costs", { costs: honoria.price }) : null;
  const seller = honoriaSeller(honoria);
  const vendor =
    tag?.vendor ??
    seller?.vendor ??
    honoria.price.map((one) => vendorByCurrency(data, one.currency)).find(Boolean) ??
    (honoria.tags.includes(FOCUS_TAG) ? data.requirements.focus.store : null);
  if (price !== null && vendor !== null) {
    return {
      rows: [
        row("honoria", say("curatedVendorTitle", { vendor, thing: null }), {
          detail: parts(
            say("curatedVendorDetail", {
              vendor,
              place: tag?.place ?? null,
              costs: honoria.price,
              rank: seller?.rank ?? null,
              built: null,
              earned: null,
            }),
          ),
          brief: parts(tag?.place, price),
          wikiTitle: tag?.vendor ?? vendor,
        }),
      ],
      quests: tag?.quests ?? [],
    };
  }
  const line = honoria.description ?? tag?.line ?? null;
  if (line === null) return { rows: [], quests: [] };
  if (PURCHASED.test(line) && collectible.offers.length > 0) {
    return { rows: [], quests: tag?.quests ?? [] };
  }
  return {
    rows: [
      row("honoria", say("honoriaEarnTitle"), {
        detail: parts(line),
        brief: parts(price),
        wikiTitle: HONORIA_WIKI,
      }),
    ],
    quests: tag?.quests ?? [],
  };
}

function curatedCollectibleRows(data: CatalogData, reader: Reader, name: string): StepRow[] {
  const cite = data.curated.items.get(name)?.cite ?? name;
  return curatedFor(data.curated, name, null).map((source, index) => {
    const facts = curatedFacts(data, reader, source, name);
    return curatedRow(data, `curated:${index}`, facts.title, {
      detail: parts(facts.detail),
      brief: facts.brief,
      wikiTitle: cite,
      alternative: index > 0,
    });
  });
}

function baroRows(data: CatalogData, name: string): StepRow[] {
  const offer = data.wiki.baro.get(name);
  if (!offer) return [];
  return [
    row("baro", say("baroTitle"), {
      detail: parts(say("baroPriceDetail", offer)),
      brief:
        offer.credits === null && offer.ducats === null
          ? []
          : parts(say("baroBrief", { credits: offer.credits, ducats: offer.ducats })),
      wikiTitle: BARO_WIKI,
    }),
  ];
}

function blueprintRelicRow(
  data: CatalogData,
  collectible: CollectibleView["collectible"],
): StepRow | null {
  const blueprint = `${collectible.name} Blueprint`;
  const relics = [...data.relics.values()].filter((relic) =>
    relic.rewards.some((reward) => reward.name === blueprint),
  );
  if (relics.length === 0) return null;
  const open = relics.filter((relic) => !relic.vaulted);
  const named = (open.length > 0 ? open : relics).map((relic) => relic.name.replace(/ Relic$/, ""));
  return row("relic", say("openVoidRelicTitle"), {
    detail: parts(
      say("blueprintRelicDetail", {
        count: open.length > 0 ? open.length : relics.length,
        relics: named.slice(0, 3),
        vaulted: open.length === 0,
      }),
    ),
    brief: parts(say("relicsBrief", { count: open.length > 0 ? open.length : relics.length })),
    prose: lead(VOID_RELIC_WIKI),
    wikiTitle: VOID_RELIC_WIKI,
  });
}

function sourceRow(data: CatalogData, collectible: CollectibleView["collectible"]): StepRow {
  const fact = data.wiki.resources.get(collectible.name);
  const source = collectible.source ?? "";
  const places = [...new Set([...Object.keys(data.regions), ...Object.keys(data.rewards)])]
    .map((place) => ({ place, at: source.indexOf(place) }))
    .filter((one) => one.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map((one) => one.place);
  return row(`get:${collectible.name}`, say("noRouteTitle"), {
    detail: parts(resourceDetail(fact?.rarity ?? null, source)),
    where: places.slice(0, 2),
    prose: acquisition(collectible.name),
    wikiTitle: fact?.link ?? collectible.name,
  });
}

function vendorRows(collectible: CollectibleView["collectible"], room: number): StepRow[] {
  return collectible.offers.slice(0, room).map((offer, index) =>
    row(
      `vendor:${index}`,
      say(offer.blueprint ? "vendorBlueprintTitle" : "vendorTitle", { vendor: offer.vendor }),
      {
        detail: parts(
          say("vendorDetail", {
            vendor: offer.vendor,
            place: offer.place,
            count: offer.count,
            cost: offer.cost,
            currency: offer.currency,
            rank: offer.rank,
            quest: offer.quest,
            blueprint: offer.blueprint,
          }),
        ),
        brief: parts(priceBrief(offer.cost, offer.currency, offer.rank)),
        where: parts(offer.place ?? offer.vendor),
        prose: lead(offer.link),
        wikiTitle: offer.link,
      },
    ),
  );
}

const PART_OF = /^(Avionics|Engines|Fuselage|Systems|Chassis|Neuroptics|Carapace|Cerebrum)$/;

function sharesFamily(item: string, ingredient: string): boolean {
  const family = item.split(" ").slice(0, 2).join(" ");
  return family.includes(" ") && ingredient.startsWith(`${family} `) && ingredient !== item;
}

function recipeSection(
  data: CatalogData,
  collectible: CollectibleView["collectible"],
): StepSection | null {
  const facts = collectible.incarnon ? data.wiki.incarnons.get(collectible.name) : undefined;
  const ingredients = facts?.install ?? collectible.recipe?.ingredients ?? [];
  const credits = facts ? null : (collectible.recipe?.credits ?? null);
  const resources = data.wiki.resources;
  const rows = ingredients.map((one) => {
    const fact = resources.get(one.name);
    const part =
      PART_OF.test(one.name) ||
      (sharesFamily(collectible.name, one.name) && !isCatalogued(data, one.name));
    const detail = part
      ? parts(relicDetail(data, one.name) ?? say("partOfDetail", { item: collectible.name }))
      : fact
        ? resourceFacts(data, one.name, fact)
        : arsenalImage(data, one.name.replace(/ (Systems|Chassis|Neuroptics)$/, "")) !== null
          ? parts(say("partConsumedDetail"))
          : resourceFacts(data, one.name, undefined);
    const title = say("resourceTitle", { name: one.name, count: one.count });
    return row(`${part ? "part" : "resource"}:${one.name}`, title, {
      detail,
      prose: detail.length > 0 ? null : acquisition(one.name),
      wikiTitle: part ? collectible.name : (fact?.link ?? one.name),
      imageUrl: part ? BLUEPRINT_ART : thingImage(data, one.name),
      thing: part ? null : one.name,
    });
  });
  if (credits !== null && credits > 0) {
    rows.push(
      row("credits", say("creditsTitle", { credits }), {
        detail: parts(say("creditsDetail")),
        wikiTitle: CREDITS,
        imageUrl: data.vendorArt[CREDITS] ?? null,
        thing: CREDITS,
      }),
    );
  }
  return rows.length === 0
    ? null
    : section("components", say("sectionComponents"), rows, { checkable: true });
}

function titleKey(entry: StepRow): string {
  const title = entry.title;
  const base =
    title.say === "vendorTitle" || (title.say === "curatedVendorTitle" && title.thing === null)
      ? `buy:${title.vendor}`
      : JSON.stringify(title);
  return `${entry.best ? "best:" : ""}${entry.alternative ? "or:" : ""}${base}`;
}

function collectiblePlan(data: CatalogData, reader: Reader, view: CollectibleView): StepPlan {
  const { collectible } = view;
  const sold = new Set(collectible.offers.map((offer) => offer.vendor.toLowerCase()));
  const hunted = new Set(
    curatedFor(data.curated, collectible.name, null).flatMap((source) =>
      source.type === "weekly" && source.boss ? [source.boss.toLowerCase()] : [],
    ),
  );
  const routes = collectibleRoutes(data, collectible.name, collectible.drops).filter(
    (route) =>
      (route.kind !== "vendor" || !sold.has(route.vendor.toLowerCase())) &&
      (route.kind !== "enemy" || !hunted.has(baseOf(route.source).toLowerCase())),
  );
  const first = collectible.regions.length > 0 ? undefined : routes[0];
  const told = curatedFor(data.curated, collectible.name, null).find((one) => one.type === "told");
  const place = collectible.regions[0] ?? (first ? routeArea(first) : null) ?? told?.place ?? null;

  const honoria = honoriaRows(data, collectible);
  const curated = curatedCollectibleRows(data, reader, collectible.name);
  const relic = blueprintRelicRow(data, collectible);
  const kept = collectible.offers.some((offer) => offer.place !== null) ? 1 : 0;
  const found = foundRows(data, reader, collectible, routes, ALTERNATIVES_SHOWN - kept);
  const how = [
    ...(relic ? [relic] : []),
    ...found,
    ...(found.length === 0 && collectible.relic ? relicRows(collectible) : []),
    ...(collectible.incarnon ? incarnonRows(data, reader, collectible.name) : []),
    ...baroRows(data, collectible.name),
    ...curated,
    ...honoria.rows,
  ];
  if (how.length === 0 && collectible.source !== null) how.push(sourceRow(data, collectible));
  const listed = new Set(how.map(titleKey));
  const vendors = vendorRows(collectible, Math.max(ALTERNATIVES_SHOWN - how.length, kept)).filter(
    (entry) => !listed.has(titleKey(entry)),
  );
  how.push(...vendors);
  const blueprint = blueprintRows(data, reader, collectible.name);
  const buildable =
    blueprint.length > 0 ||
    collectible.offers.some((offer) => offer.blueprint) ||
    BLUEPRINT_TOLD.test(told?.how ?? "") ||
    how.length === 0;
  if ((collectible.recipe?.ingredients.length ?? 0) > 0 && !collectible.incarnon && buildable) {
    how.push(
      ...blueprint,
      row(`build:${collectible.name}`, say("foundryTitle"), {
        detail: parts(say("foundryDetail")),
        brief: parts(say("foundryBrief")),
        prose: blueprint.length === 0 ? acquisition(collectible.name) : null,
        wikiTitle: collectible.name,
      }),
    );
  }
  if (how.length === 0) {
    how.push(
      row(`get:${collectible.name}`, say("noRouteTitle"), {
        prose: acquisition(collectible.name),
        wikiTitle: collectible.name,
      }),
    );
  }

  const incarnon = collectible.incarnon ? data.wiki.incarnons.get(collectible.name) : undefined;
  const curatedQuests = [
    ...curatedFor(data.curated, collectible.name, null)
      .slice(0, 1)
      .flatMap((source) =>
        "quest" in source && source.quest && source.type !== "quest" ? [source.quest] : [],
      ),
    ...(vendors.length > 0 ? collectible.offers.slice(0, 1) : []).flatMap((offer) =>
      vendorGates(data.curated, offer.vendor),
    ),
  ];
  const requires = incarnon?.requires ?? [];
  const steelPathOnly =
    routes.length > 0 &&
    how.length === found.length &&
    routes.every((route) => onSteelPath(data, route));
  const unlocks = steelPathOnly
    ? [STEEL_PATH]
    : requires.filter((name) => sameName(name, STEEL_PATH));
  const prerequisites = [
    ...requirementRows(data, routeRequirements(data, first), collectible.name),
    ...questRowsFor(data, [
      ...requires.filter((name) => !unlocks.includes(name)),
      ...honoria.quests,
      ...curatedQuests,
    ]),
    ...unlocks.map((name) =>
      row(`unlock:${name}`, say("unlockTitle", { hub: name }), {
        prose: lead(name),
        wikiTitle: name,
      }),
    ),
    ...(baroRows(data, collectible.name).length > 0
      ? [row("relay", say("relayTitle"), { prose: lead(RELAY_WIKI), wikiTitle: RELAY_WIKI })]
      : []),
    ...(place === null ? [] : reachRows(data, [place])),
  ];

  const sections = [
    section("prerequisites", say("sectionPrerequisites"), prerequisites),
    section("how", say("sectionHowToGet"), how),
  ];
  const recipe = collectible.incarnon || buildable ? recipeSection(data, collectible) : null;
  if (recipe) sections.push(recipe);
  return { sections: sections.filter((entry) => entry.groups.some((g) => g.rows.length > 0)) };
}

export function questStepPlan(data: CatalogData, quest: Quest, reader: Reader): StepPlan {
  const needs = questNeeds(data.spine, quest.name);
  const mode = quest.kind === "mode";
  const owned = quest.needs.flatMap((need) => (need.quest === null ? [] : [need.quest]));
  const prerequisites = [
    ...questRowsFor(data, [...needs.quests, ...owned]),
    ...needs.junctions.map((junction) => junctionRow(data, junction)),
    ...reachRows(data, quest.availableAt),
    ...(RELAY_NEED.test(quest.requirement ?? "")
      ? [row("relay", say("relayTitle"), { prose: lead(RELAY_WIKI), wikiTitle: RELAY_WIKI })]
      : []),
    ...quest.needs.map((need) =>
      row(`need:${need.need}`, say("needTitle", { need: need.need }), {
        detail: parts(need.how),
        wikiTitle: need.wiki,
        thing: need.need,
      }),
    ),
    ...(quest.starChart
      ? [
          row(STAR_CHART_ROW, say("starChartTitle"), {
            detail: parts(say("starChartDetail", { place: reader.placeLeft ?? null })),
            wikiTitle: STAR_CHART_WIKI,
          }),
        ]
      : []),
  ];
  const start = row(
    `start:${quest.name}`,
    mode
      ? say("modeStartTitle", { mode: quest.name })
      : say("questStartTitle", { quest: quest.name }),
    {
      detail: parts(quest.start),
      prose: lead(quest.wikiTitle),
      wikiTitle: quest.wikiTitle,
    },
  );
  return linked(
    data,
    {
      sections: [
        section(PREREQUISITES, say("sectionPrerequisites"), prerequisites),
        section("how", say("sectionHowToGet"), [start]),
      ],
    },
    {
      self: quest.name,
      masteryReq: needs.mastery,
      masteryRank: reader.masteryRank,
      done: reader.done ?? new Set(),
    },
  );
}

export interface PlanLock {
  row: string;
  gap: ReachGap;
}

function junctionGap(reach: Reach, place: string): ReachGap | null {
  const gap = placeGap(reach, place);
  return gap?.kind === "junction" ? gap : null;
}

function rowGap(entry: StepRow, reach: Reach): ReachGap | null {
  if (entry.id === MASTERY_ROW && entry.title.say === "masteryTitle") {
    return rankGap(reach, entry.title.rank);
  }
  if (entry.id.startsWith(PLACE_ROW)) return junctionGap(reach, entry.id.slice(PLACE_ROW.length));
  if (entry.id.startsWith(JUNCTION_ROW)) {
    return junctionGap(reach, entry.id.slice(JUNCTION_ROW.length).replace(JUNCTION, ""));
  }
  if (entry.id.startsWith(JUNCTIONS_ROW)) {
    for (const junction of entry.id.slice(JUNCTIONS_ROW.length).split(LIST_SEPARATOR)) {
      const gap = junctionGap(reach, junction.replace(JUNCTION, ""));
      if (gap) return gap;
    }
  }
  if (entry.id.startsWith(PLACES_ROW)) {
    for (const place of entry.id.slice(PLACES_ROW.length).split(LIST_SEPARATOR)) {
      const gap = junctionGap(reach, place);
      if (gap) return gap;
    }
  }
  return null;
}

export function planLock(plan: StepPlan, reach: Reach): PlanLock | null {
  const rows = plan.sections
    .filter((entry) => entry.id === PREREQUISITES)
    .flatMap((entry) => entry.groups.flatMap((group) => group.rows));
  for (const entry of rows) {
    const gap = rowGap(entry, reach);
    if (gap) return { row: entry.id, gap };
  }
  return null;
}

export interface Proof {
  places: ReadonlySet<string> | null;
  clan: boolean;
  intrinsics: Readonly<Record<string, number>>;
  standing: ReadonlyMap<string, number>;
}

const RAILJACK_DISCIPLINES = [
  "LPS_PILOTING",
  "LPS_GUNNERY",
  "LPS_TACTICAL",
  "LPS_ENGINEERING",
  "LPS_COMMAND",
];
const RANK_ROW = "rank:";
const INTRINSICS_ROW = "intrinsics:";
const CLAN_ROW = "clan:";
const SPACES = /[^a-z0-9]/g;

function reached(proof: Proof, place: string): boolean {
  return proof.places?.has(place) ?? false;
}

function rankLevel(ranks: readonly string[], label: string): number | null {
  if (/^\d+$/.test(label)) return Number(label);
  const key = label.toLowerCase().replace(SPACES, "");
  const index = ranks.findIndex((one) => one.toLowerCase().replace(SPACES, "") === key);
  return index === -1 ? null : index + 1;
}

function proven(data: CatalogData, entry: StepRow, proof: Proof): boolean {
  const { id } = entry;
  if (id.startsWith(PLACE_ROW)) return reached(proof, id.slice(PLACE_ROW.length));
  if (id.startsWith(PLACES_ROW)) {
    return id
      .slice(PLACES_ROW.length)
      .split(LIST_SEPARATOR)
      .every((place) => reached(proof, place));
  }
  if (id.startsWith(JUNCTION_ROW)) {
    return reached(proof, id.slice(JUNCTION_ROW.length).replace(JUNCTION, ""));
  }
  if (id.startsWith(JUNCTIONS_ROW)) {
    return id
      .slice(JUNCTIONS_ROW.length)
      .split(LIST_SEPARATOR)
      .every((junction) => reached(proof, junction.replace(JUNCTION, "")));
  }
  if (id.startsWith(CLAN_ROW)) return proof.clan;
  if (id.startsWith(INTRINSICS_ROW)) {
    const rank = Number(id.slice(INTRINSICS_ROW.length));
    return RAILJACK_DISCIPLINES.every((skill) => (proof.intrinsics[skill] ?? 0) >= rank);
  }
  if (id.startsWith(RANK_ROW) && entry.title.say === "rankTitle") {
    const syndicate = data.curated.standing.get(id.slice(RANK_ROW.length));
    if (!syndicate) return false;
    const level = rankLevel(syndicate.ranks, entry.title.rank);
    const have = proof.standing.get(syndicate.tag);
    return level !== null && have !== undefined && have >= level;
  }
  return false;
}

export function provenPlan(data: CatalogData, plan: StepPlan, proof: Proof): StepPlan {
  return {
    sections: plan.sections.map((entry) =>
      entry.id !== PREREQUISITES
        ? entry
        : {
            ...entry,
            groups: entry.groups.map((group) => {
              const rows = group.rows.map((one) =>
                one.done || !proven(data, one, proof) ? one : { ...one, done: true },
              );
              return {
                ...group,
                rows: [...rows.filter((one) => one.done), ...rows.filter((one) => !one.done)],
              };
            }),
          },
    ),
  };
}
