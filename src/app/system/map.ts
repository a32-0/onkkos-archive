import "server-only";

import { redirect } from "next/navigation";

import { cardOf } from "@/app/catch-up/summary";
import { SUMMARY } from "@/content/catch-up";
import { allPlaces } from "@/domain/catalog/places";
import { newestMonth, updateFor } from "@/domain/catalog/updates";
import { bestPlaces, itemLine, masteryReqOf } from "@/domain/catalog/whats-new";
import { masteredPlaces, placeMap, systemStandings } from "@/domain/place/map";
import { readReach } from "@/domain/place/reach";
import type { SystemEntry } from "@/domain/place/schema";
import { firstPlace, startHere, type PlaceRef } from "@/domain/place/start-here";
import { itemRanks } from "@/domain/place/state";
import { describeMonth, toYearMonth } from "@/domain/since";
import { readParam, type ResolvedSearchParams } from "@/domain/types/next";
import { catalogData, updateSources } from "@/infra/catalog/data";
import { loadSystems, placeCatalog, placeIndex } from "@/infra/place/load";
import type { Screen } from "@/infra/screen";
import { readPlace, readSince } from "@/infra/session";
import { gameIcons } from "@/infra/wiki/icons";
import { placeRoute, ROUTES } from "@/routes";
import type { MapView } from "@/screens/map/state";
import { mapView } from "@/screens/map/view";
import type { SummaryCardView } from "@/screens/summary/state";

export interface MapAt {
  system: SystemEntry;
  place: string;
}

function located(
  systems: readonly SystemEntry[],
  id: string | null,
  place: string | null,
): MapAt | null {
  if (id === null || place === null) return null;
  const retired = !systems.some((one) => one.id === id);
  const system = systems.find(
    (one) => one.released && (retired || one.id === id) && one.places.includes(place),
  );
  return system ? { system, place } : null;
}

function startOf(screen: Screen): PlaceRef | null {
  return startHere(
    screen.graph,
    screen.profile,
    loadSystems().systems,
    placeIndex(),
    itemRanks(screen.profile, placeCatalog().entries),
  );
}

export async function mapAt(
  screen: Screen,
  query: ResolvedSearchParams,
  strict: boolean,
): Promise<{ at: MapAt; start: PlaceRef | null }> {
  const { systems } = loadSystems();
  const start = startOf(screen);
  const at = located(systems, readParam(query, "system"), readParam(query, "place"));
  if (at) return { at, start };
  const last = await readPlace();
  const kept = last && located(systems, last.system, last.place);
  const target = kept
    ? { system: kept.system.id, place: kept.place }
    : (start ?? firstPlace(systems));
  if (!target) redirect(ROUTES.goals);
  if (strict) redirect(placeRoute(target.system, target.place));
  const entry = located(systems, target.system, target.place);
  if (!entry) redirect(ROUTES.goals);
  return { at: entry, start };
}

export async function mapOf(
  screen: Screen,
  at: MapAt,
  start: PlaceRef | null,
): Promise<{ view: MapView; card: SummaryCardView }> {
  const updateData = updateSources();
  const chosen = await readSince();
  const since = chosen ?? newestMonth(screen.graph, updateData) ?? toYearMonth(new Date());
  const { systems, colors, entrances } = loadSystems();
  const index = placeIndex();
  const data = catalogData();
  const ranks = itemRanks(screen.profile, placeCatalog().entries);
  const reach = readReach(screen.graph, screen.profile);
  const sources = {
    data,
    places: new Set(allPlaces(screen.graph).map((place) => place.name)),
    bestPlaces: bestPlaces(index),
    reach,
    now: Date.now(),
  };
  const map = placeMap({
    system: at.system,
    place: at.place,
    view: index.get(at.place) ?? null,
    ranks,
    reach,
    since,
    lineOf: (name) => itemLine(sources, name),
    masteryReqOf: (name) => masteryReqOf(data, name),
  });

  const standings = systemStandings(systems, index, ranks, reach, since);
  const card = cardOf(
    updateFor(screen.graph, updateData, since),
    SUMMARY.countingFrom,
    describeMonth(since),
  );
  return {
    view: mapView({
      map,
      standings,
      everyPlace: masteredPlaces(standings),
      start,
      icons: await gameIcons(),
      orbs: colors,
      entrances,
    }),
    card,
  };
}
