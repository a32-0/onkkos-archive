import type { Graph } from "@/domain/graph/schema";
import { findNextPlanet } from "@/domain/graph/star-chart";
import type { CatalogEntry } from "@/domain/place/catalog";
import { itemRanks, stateOf } from "@/domain/place/state";
import type { RawProfile } from "@/domain/types/profile";

export interface Reading {
  profile: RawProfile;
  milestones: readonly string[];
}

export type Unlock =
  | { kind: "rank"; rank: number }
  | { kind: "milestone"; id: string }
  | { kind: "place"; place: string }
  | { kind: "item"; item: CatalogEntry };

function newRank(before: RawProfile, now: RawProfile): Unlock[] {
  if (typeof before.PlayerLevel !== "number" || typeof now.PlayerLevel !== "number") return [];
  return now.PlayerLevel > before.PlayerLevel ? [{ kind: "rank", rank: now.PlayerLevel }] : [];
}

function newPlaces(graph: Graph, before: RawProfile, now: RawProfile): Unlock[] {
  if (!Array.isArray(before.Missions) || !Array.isArray(now.Missions)) return [];
  const open = new Set(findNextPlanet(graph, before).unlocked);
  return findNextPlanet(graph, now)
    .unlocked.filter((place) => !open.has(place))
    .map((place) => ({ kind: "place", place }));
}

function newlyMastered(
  entries: ReadonlyMap<string, CatalogEntry>,
  before: RawProfile,
  now: RawProfile,
): Unlock[] {
  const then = itemRanks(before, entries);
  const today = itemRanks(now, entries);
  if (then === null || today === null) return [];
  const mastered = new Map<string, CatalogEntry>();
  for (const item of entries.values()) {
    if (stateOf(item, today).kind !== "done" || stateOf(item, then).kind === "done") continue;
    mastered.set(item.uniqueName, item);
  }
  return [...mastered.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => ({ kind: "item", item }));
}

export function unlocksBetween(
  before: Reading,
  now: Reading,
  graph: Graph,
  entries: ReadonlyMap<string, CatalogEntry>,
): Unlock[] {
  const reached = new Set(before.milestones);
  return [
    ...newRank(before.profile, now.profile),
    ...now.milestones
      .filter((id) => !reached.has(id))
      .map((id): Unlock => ({ kind: "milestone", id })),
    ...newPlaces(graph, before.profile, now.profile),
    ...newlyMastered(entries, before.profile, now.profile),
  ];
}
