import { catalogByUniqueName, type CatalogItem } from "@/domain/catalog/items";
import { rankFromXp, type MasteryWeight } from "@/domain/catalog/mastery";
import type { MasteryRules } from "@/domain/catalog/rules";
import type { WikiNode } from "@/domain/catalog/wiki";
import type { RawProfile } from "@/domain/types/profile";

const INTRINSIC_PREFIX = "LPS_";
const SHOWN = 3;

type GearKind = "necramech" | "warframe" | "forty" | "weapon";
type PieceKind = "yours" | "intrinsic" | "node";

interface Way {
  count: number;
  worth: number;
  covers: boolean;
}

export type RankWay = (Way & { kind: GearKind; maxRank: number }) | (Way & { kind: PieceKind });

export interface RankItem {
  item: CatalogItem;
  rank: number;
  left: number;
}

export type RankProgress =
  | { state: "highest"; rank: number }
  | {
      state: "progress";
      rank: number;
      next: number;
      share: number;
      full: boolean;
      gilds: boolean;
      left: number;
      shown: RankItem[];
      rest: RankItem[];
      covers: boolean;
      newWeapons: number;
      newWeaponRank: number;
      ways: RankWay[];
      unlocks: CatalogItem[];
    };

function partsOf(left: number, worth: number): number {
  return Math.max(1, Math.ceil(left / worth));
}

export function rankThreshold(rank: number, { ranks }: MasteryRules): number {
  const { step, lastPlain, legendaryStep } = ranks;
  if (rank <= lastPlain) return step * rank * rank;
  return step * lastPlain ** 2 + legendaryStep * (rank - lastPlain);
}

function points(factor: number, rank: number, { affinity, warframe }: MasteryRules): number {
  return (rank * factor * warframe.points) / (warframe.maxRank * affinity.warframe);
}

function nodePoints(profile: RawProfile, nodes: readonly WikiNode[]): number {
  const mastery = new Map(nodes.flatMap((node) => (node.tag ? [[node.tag, node.mastery]] : [])));
  let total = 0;
  for (const mission of profile.Missions ?? []) {
    const points = mastery.get(mission?.Tag ?? "") ?? 0;
    if ((mission.Completes ?? 0) > 0) total += points;
    if ((mission.Tier ?? 0) > 0) total += points;
  }
  return total;
}

function nodesLeft(profile: RawProfile, nodes: readonly WikiNode[]): number[] {
  const played = new Map((profile.Missions ?? []).map((mission) => [mission?.Tag ?? "", mission]));
  const left: number[] = [];
  for (const node of nodes) {
    if (!node.tag || node.mastery <= 0) continue;
    const mission = played.get(node.tag);
    if ((mission?.Completes ?? 0) <= 0) left.push(node.mastery);
    if ((mission?.Tier ?? 0) <= 0) left.push(node.mastery);
  }
  return left.sort((a, b) => b - a);
}

function intrinsicRanks(profile: RawProfile): number {
  let ranks = 0;
  for (const [key, value] of Object.entries(profile.PlayerSkills ?? {})) {
    if (key.startsWith(INTRINSIC_PREFIX) && typeof value === "number" && value > 0) ranks += value;
  }
  return ranks;
}

function newItems(
  kind: Exclude<GearKind, "necramech">,
  left: number,
  rules: MasteryRules,
): RankWay {
  const { maxRank, points: worth } = rules[kind];
  return { kind, maxRank, count: partsOf(left, worth), worth, covers: true };
}

function fromPieces(pieces: readonly number[], left: number): Way | null {
  let sum = 0;
  let count = 0;
  for (const piece of pieces) {
    if (sum >= left) break;
    sum += piece;
    count += 1;
  }
  return count === 0 ? null : { count, worth: sum / count, covers: sum >= left };
}

function pieces(kind: PieceKind, worths: readonly number[], left: number): RankWay | null {
  const way = fromPieces(worths, left);
  return way && { kind, ...way };
}

function necramechWay(rules: MasteryRules, count: number, left: number): RankWay | null {
  const { maxRank, points: worth } = rules.necramech;
  const way = fromPieces(Array<number>(count).fill(worth), left);
  return way && { kind: "necramech", maxRank, ...way };
}

function waysOf(
  profile: RawProfile,
  { nodes, rules }: MasterySources,
  shown: readonly RankItem[],
  left: number,
  necramechs: number,
): RankWay[] {
  const intrinsics = Math.max(0, rules.intrinsicRanks - intrinsicRanks(profile));
  const ways = [
    necramechWay(rules, necramechs, left),
    newItems("warframe", left, rules),
    newItems("forty", left, rules),
    newItems("weapon", left, rules),
    pieces(
      "yours",
      shown.map((one) => one.left),
      left,
    ),
    pieces("intrinsic", Array<number>(intrinsics).fill(rules.intrinsic), left),
    pieces("node", nodesLeft(profile, nodes), left),
  ];
  return ways.filter((way): way is RankWay => way !== null).sort((a, b) => b.worth - a.worth);
}

interface Ranked {
  owned: number;
  gilds: boolean;
  items: RankItem[];
}

function ranked(
  profile: RawProfile,
  catalog: CatalogItem[],
  weights: ReadonlyMap<string, MasteryWeight>,
  rules: MasteryRules,
): Ranked | null {
  const xpInfo = profile.LoadOutInventory?.XPInfo;
  if (!Array.isArray(xpInfo) || xpInfo.length === 0) return null;
  const byUniqueName = catalogByUniqueName(catalog);
  const items: RankItem[] = [];
  let owned = 0;
  let gilds = false;
  for (const entry of xpInfo) {
    const item = byUniqueName.get(entry.ItemType);
    const weight =
      weights.get(entry.ItemType) ??
      (item ? { factor: item.affinityFactor, maxRank: item.maxRank, gilded: false } : null);
    if (!weight) continue;
    const rank = rankFromXp(entry.XP ?? 0, weight.factor, weight.maxRank);
    owned += points(weight.factor, rank, rules);
    if (weight.gilded && rank > 0) gilds = true;
    if (item) {
      items.push({
        item,
        rank,
        left: points(weight.factor, weight.maxRank, rules) - points(weight.factor, rank, rules),
      });
    }
  }
  return { owned, gilds, items };
}

function shortestWay(below: readonly RankItem[], left: number): RankItem[] {
  const way: RankItem[] = [];
  let sum = 0;
  for (const one of below) {
    if (sum >= left || way.length === SHOWN) break;
    way.push(one);
    sum += one.left;
  }
  return way;
}

export interface MasterySources {
  catalog: CatalogItem[];
  weights: ReadonlyMap<string, MasteryWeight>;
  nodes: readonly WikiNode[];
  rules: MasteryRules;
}

export function rankProgress(profile: RawProfile, sources: MasterySources): RankProgress | null {
  const { catalog, weights, nodes, rules } = sources;
  const rank = profile.PlayerLevel;
  if (typeof rank !== "number") return null;
  const read = ranked(profile, catalog, weights, rules);
  if (read === null) return null;
  if (rank >= rules.ranks.highest) return { state: "highest", rank };

  const { owned, gilds, items } = read;
  const total = Math.max(
    owned + nodePoints(profile, nodes) + intrinsicRanks(profile) * rules.intrinsic,
    rankThreshold(rank, rules),
  );
  const next = rank + 1;
  const from = rankThreshold(rank, rules);
  const to = rankThreshold(next, rules);
  const left = Math.max(0, to - total);
  const below = items
    .filter((one) => one.left > 0 && one.rank > 0)
    .sort((a, b) => b.left - a.left || a.item.name.localeCompare(b.item.name));
  const shown = left > 0 ? shortestWay(below, left) : [];
  const known = new Set(items.map((one) => one.item.uniqueName));
  return {
    state: "progress",
    rank,
    next,
    share: Math.min(1, (total - from) / (to - from)),
    full: left === 0,
    gilds,
    left,
    shown,
    rest: shown.length > 0 ? below.slice(shown.length) : [],
    covers: shown.reduce((sum, one) => sum + one.left, 0) >= left,
    newWeapons: partsOf(left, rules.weapon.points),
    newWeaponRank: rules.weapon.maxRank,
    ways:
      left > 0
        ? waysOf(
            profile,
            sources,
            shown,
            left,
            catalog.filter((item) => item.kind === "Necramech" && !known.has(item.uniqueName))
              .length,
          )
        : [],
    unlocks: catalog.filter((item) => item.masteryReq === next && !known.has(item.uniqueName)),
  };
}
