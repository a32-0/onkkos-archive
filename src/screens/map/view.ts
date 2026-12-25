import { BRIEF, briefLine } from "@/content/checks";
import { shortName } from "@/content/names";
import { REACH } from "@/content/reach";
import { MAP } from "@/content/system";
import type {
  MapGroup,
  MapTile,
  PlaceMap,
  PlaceStanding,
  SystemStanding,
} from "@/domain/place/map";
import type { ReachGap } from "@/domain/place/reach";
import type { PlaceRef } from "@/domain/place/start-here";
import { itemRoute, mapCategoryRoute, placeRoute } from "@/routes";
import type { PlaceOverviewKind } from "@/ui/PlaceOverview/PlaceOverview";

import { tileLines } from "../summary/lines";
import type {
  MapGroupView,
  MapTileView,
  MapView,
  PlaceListSystem,
  PlaceRowView,
  PlaceSectionView,
} from "./state";
import { GROUP_SYMBOLS } from "./symbols";

const FROM = "navigation";

type Art = Readonly<Record<string, string>>;

export interface MapViewInput {
  map: PlaceMap;
  standings: readonly SystemStanding[];
  everyPlace: number | null;
  start: PlaceRef | null;
  icons: Art;
  orbs: Art;
  entrances: Readonly<Record<string, string>>;
}

function tileWords(tile: MapTile): { reading: string; place: string } {
  if (tile.route) {
    const { runs, rotation, chance, node, mission } = tile.route;
    return {
      reading: BRIEF.oddsBrief({ runs, rotation, stage: null, chance, unit: "run" }) ?? "",
      place: briefLine([node, mission]),
    };
  }
  const words = tileLines(tile.line?.reading ?? [], tile.line?.where ?? []);
  return { reading: words.reading, place: words.place || (tile.from ?? "") };
}

function tileView(tile: MapTile, group: string): MapTileView {
  const { state } = tile;
  const words = tileWords(tile);
  return {
    name: shortName(tile.name, group),
    href: itemRoute(tile.page, FROM),
    art: tile.art,
    reading: words.reading,
    place:
      state.kind === "ranked"
        ? briefLine([MAP.rank(state.rank, state.max), words.place])
        : words.place,
    left: tile.left,
    mastered: tile.mastered,
    fresh: tile.fresh,
    beyond: tile.need !== null,
  };
}

function beyondWords(
  group: MapGroup,
  have: number | null,
  shown: (tile: MapTile) => boolean,
  fresh: boolean,
) {
  const needs = group.tiles.flatMap((tile) =>
    shown(tile) && tile.need !== null ? [tile.need] : [],
  );
  if (needs.length === 0 || have === null) return null;
  return {
    title: REACH.title(needs.length),
    whole: REACH.whole(needs.length, MAP.groups[group.group], fresh),
    line: REACH.rank(needs.length, Math.min(...needs), have),
  };
}

function groupView(
  group: MapGroup,
  map: PlaceMap,
  input: MapViewInput,
  ranked: boolean,
): MapGroupView {
  return {
    id: `map-${group.group}`,
    key: group.group,
    lenses: ranked,
    mastered: ranked && group.tiles.length > 0 && group.tiles.every((tile) => tile.mastered),
    name: MAP.groups[group.group].name,
    icon: input.icons[group.group] ?? null,
    ...(GROUP_SYMBOLS[group.group] && { symbol: GROUP_SYMBOLS[group.group] }),
    tiles: group.tiles.map((tile) => tileView(tile, group.group)),
    more: {
      left: beyondWords(group, map.rank, (tile) => tile.left, false),
      fresh: beyondWords(group, map.rank, (tile) => tile.fresh, true),
    },
  };
}

function fraction(done: number, readable: number): { count: string; label: string } {
  return { count: MAP.fraction(done, readable), label: MAP.mastered };
}

function gapWords(gap: ReachGap | null): string | undefined {
  if (gap?.kind === "junction") return MAP.junctionGap(gap.from, gap.to);
  if (gap?.kind === "clan") return MAP.clanGap;
  return undefined;
}

function placeRow(
  standing: PlaceStanding,
  system: string,
  input: MapViewInput,
  onView: boolean,
): PlaceRowView {
  const gap = gapWords(standing.gap);
  const entrance = input.entrances[standing.place];
  return {
    name: standing.place,
    href: placeRoute(system, standing.place),
    orb: input.orbs[standing.place] ?? null,
    ...(standing.mastered
      ? { mastered: MAP.mastered }
      : standing.readable > 0 && { count: fraction(standing.done, standing.readable) }),
    ...(isStartAt(input.start, system, standing.place) && { startHere: MAP.startHere }),
    ...(standing.fresh && { isNew: MAP.newItems }),
    ...(gap && { gap }),
    ...(entrance && { note: MAP.entrance(entrance) }),
    listed: standing.gap === null || onView,
    onView,
  };
}

function isStartAt(start: PlaceRef | null, system: string, place: string): boolean {
  return start?.system === system && start.place === place;
}

function moreFor(
  standings: readonly PlaceStanding[],
  onView: string | null,
): { title: string; line: string } | null {
  const beyond = standings.filter((one) => one.gap !== null && one.place !== onView);
  if (beyond.length === 0) return null;
  const next = beyond.flatMap((one) => (one.gap?.kind === "junction" ? [one.gap] : []))[0];
  const clan = beyond.some((one) => one.gap?.kind === "clan");
  return {
    title: REACH.title(beyond.length),
    line: MAP.morePlaces(beyond.length, next ? { from: next.from, to: next.to } : null, clan),
  };
}

function sectionsOf(
  standing: SystemStanding,
  input: MapViewInput,
  onView: string | null,
): PlaceSectionView[] {
  const { system, places } = standing;
  const sections: PlaceSectionView[] = [];
  for (const place of places) {
    const title = system.headings?.[place.place];
    if (title !== undefined || sections.length === 0) {
      sections.push({ title: title ?? null, rows: [] });
    }
    sections.at(-1)?.rows.push(placeRow(place, system.id, input, place.place === onView));
  }
  return sections;
}

function placeList(input: MapViewInput): PlaceListSystem[] {
  const { map } = input;
  return input.standings
    .filter((standing) => standing.system.released)
    .map((standing) => {
      const here = standing.system.id === map.system.id;
      const onView = here ? map.place : null;
      return {
        id: standing.system.id,
        name: standing.system.name,
        listed: here || standing.inReach,
        sections: sectionsOf(standing, input, onView),
        more: moreFor(standing.places, onView),
      };
    });
}

function leftByKind(map: PlaceMap, input: MapViewInput): PlaceOverviewKind[] {
  return map.sections
    .filter((section) => section.catalog === "arsenal")
    .flatMap((section) => section.groups)
    .flatMap((group) => {
      const count = group.tiles.filter((tile) => tile.left && tile.need === null).length;
      if (count === 0) return [];
      const symbol = GROUP_SYMBOLS[group.group];
      return [
        {
          name: MAP.groups[group.group].name,
          icon: input.icons[group.group] ?? null,
          ...(symbol && { symbol }),
          count,
          href: mapCategoryRoute(group.group, map.system.id, map.place),
        },
      ];
    });
}

export function mapView(input: MapViewInput): MapView {
  const { map } = input;
  const kinds = leftByKind(map, input);
  const every = input.everyPlace;
  const nothing = every === null && !map.sections.some((section) => section.catalog === "arsenal");
  return {
    place: map.place,
    systemName: map.system.name,
    overview: {
      orb: input.orbs[map.place] ?? null,
      done: map.done,
      readable: map.readable,
      count: every === null ? MAP.fraction(map.done, map.readable) : MAP.fraction(every, every),
      label: every === null ? MAP.itemsMastered : MAP.everyPlace,
      progressLabel: MAP.progress(map.place),
      ...(kinds.length > 0 && !map.mastered && { left: { caption: MAP.stillToMaster, kinds } }),
      ...(nothing && {
        nothing: { title: MAP.nothingToMaster, line: MAP.nothingToMasterLine(map.place) },
      }),
    },
    empty: {
      left: MAP.emptyLens.left(map.place),
      mastered: MAP.emptyLens.mastered(map.place),
      new: MAP.emptyLens.new(map.place),
    },
    sections: map.sections.map((section) => ({
      id: section.catalog,
      label: section.catalog === "arsenal" ? MAP.arsenal : MAP.collection,
      groups: section.groups.map((group) =>
        groupView(group, map, input, section.catalog === "arsenal"),
      ),
    })),
    system: map.system.id,
    places: placeList(input),
  };
}
