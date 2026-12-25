import "server-only";

import { goalState } from "@/app/goals/goals";
import { RANK } from "@/content/rank";
import { UNLOCKS } from "@/content/unlocks";
import { bestPlaces, masteryReqOf } from "@/domain/catalog/whats-new";
import type { Group } from "@/domain/place/catalog";
import { rankGap, readReach } from "@/domain/place/reach";
import { completionOf, itemRanks, stateOf } from "@/domain/place/state";
import { unlocksBetween, type Unlock } from "@/domain/profile/unlocks";
import { catalogData } from "@/infra/catalog/data";
import { loadSystems, placeCatalog, placeIndex } from "@/infra/place/load";
import { forgetPreviousRead } from "@/infra/profile/read";
import { previousScreen, type Screen } from "@/infra/screen";
import { gameIcons } from "@/infra/wiki/icons";
import { gameRules } from "@/infra/wiki/rules";
import { mapCategoryRoute, placeRoute, ROUTES } from "@/routes";
import { milestoneRows } from "@/screens/goals/view";
import { GROUP_SYMBOLS, ITEM_MASTERED } from "@/screens/map/symbols";
import type { UnlocksView, UnlockView } from "@/screens/shell/unlocks-view";

const SHOWN = 4;

type Icons = Awaited<ReturnType<typeof gameIcons>>;

function systemOf(place: string): string | null {
  return (
    loadSystems().systems.find((one) => one.released && one.places.includes(place))?.id ?? null
  );
}

function rankView(rank: number): UnlockView {
  const highest = rank >= gameRules().mastery.ranks.highest;
  return {
    key: "rank",
    mark: { kind: "rank", seal: RANK.seal(rank) },
    state: UNLOCKS.states.rank,
    name: UNLOCKS.rank(rank),
    next: highest ? UNLOCKS.highest : UNLOCKS.nextRank(rank + 1),
    action: highest ? UNLOCKS.search : UNLOCKS.seeWay(rank + 1),
    href: highest ? ROUTES.goals : ROUTES.rank,
  };
}

function milestoneView(screen: Screen, id: string): UnlockView | null {
  const { steelPath } = gameRules();
  const row = milestoneRows(goalState(screen).done, steelPath).find((one) => one.id === id);
  const words = UNLOCKS.milestones[id];
  if (!row || !words) return null;
  const system = words.place ? systemOf(words.place) : null;
  return {
    key: `milestone:${id}`,
    mark: { kind: "icon", icon: row.icon, tone: "gold" },
    state: UNLOCKS.states.milestone,
    name: words.name,
    next: typeof words.line === "string" ? words.line : words.line(steelPath),
    ...(words.place && system
      ? {
          action: UNLOCKS.goTo(words.place),
          href: placeRoute(system, words.place),
        }
      : { action: UNLOCKS.search, href: ROUTES.goals }),
  };
}

function placeView(screen: Screen, place: string): UnlockView | null {
  const system = systemOf(place);
  if (!system) return null;
  const ranks = itemRanks(screen.profile, placeCatalog().entries);
  const { done, readable } = completionOf(placeIndex().get(place)?.items ?? [], ranks);
  return {
    key: `place:${place}`,
    mark: { kind: "place", orb: loadSystems().colors[place] ?? null },
    state: UNLOCKS.states.place,
    name: place,
    next: readable > done ? UNLOCKS.toMaster(readable - done) : UNLOCKS.allMastered,
    action: UNLOCKS.goTo(place),
    href: placeRoute(system, place),
  };
}

function leftAt(screen: Screen, place: string, group: Group): number {
  const ranks = itemRanks(screen.profile, placeCatalog().entries);
  const reach = readReach(screen.graph, screen.profile);
  const items = placeIndex().get(place)?.items ?? [];
  return items.filter(
    (item) =>
      item.group === group &&
      stateOf(item, ranks).kind !== "done" &&
      rankGap(reach, masteryReqOf(catalogData(), item.name)) === null,
  ).length;
}

function itemView(
  screen: Screen,
  { item }: Extract<Unlock, { kind: "item" }>,
  icons: Icons,
): UnlockView {
  const place = bestPlaces(placeIndex()).get(item.name) ?? null;
  const system = place ? systemOf(place) : null;
  const count = place && system ? leftAt(screen, place, item.group) : 0;
  const url = icons[item.group];
  const symbol = GROUP_SYMBOLS[item.group];
  const head = {
    key: `item:${item.uniqueName}`,
    mark: url
      ? ({ kind: "game", url } as const)
      : ({ kind: "icon", icon: symbol ?? ITEM_MASTERED, tone: "green" } as const),
    state: UNLOCKS.states.item,
    name: item.name,
  };
  if (!place || !system) {
    return { ...head, next: UNLOCKS.nextItem, action: UNLOCKS.search, href: ROUTES.goals };
  }
  if (count === 0) {
    return {
      ...head,
      next: UNLOCKS.noneLeft(item.group, place),
      action: UNLOCKS.goTo(place),
      href: placeRoute(system, place),
    };
  }
  return {
    ...head,
    next: UNLOCKS.left(item.group, count, place),
    action: UNLOCKS.seeLeft(count),
    href: mapCategoryRoute(item.group, system, place),
  };
}

function viewOf(screen: Screen, unlock: Unlock, icons: Icons): UnlockView | null {
  if (unlock.kind === "rank") return rankView(unlock.rank);
  if (unlock.kind === "milestone") return milestoneView(screen, unlock.id);
  if (unlock.kind === "place") return placeView(screen, unlock.place);
  return itemView(screen, unlock, icons);
}

function readingOf(screen: Screen) {
  return { profile: screen.profile, milestones: goalState(screen).done.map((goal) => goal.id) };
}

export async function unlocksOf(screen: Screen): Promise<UnlocksView | null> {
  const before = await previousScreen(screen);
  if (!before) return null;
  const found = unlocksBetween(
    readingOf(before),
    readingOf(screen),
    screen.graph,
    placeCatalog().entries,
  );
  const icons = found.some((one) => one.kind === "item") ? await gameIcons() : {};
  const views = found.flatMap((one) => viewOf(screen, one, icons) ?? []);
  if (views.length === 0) {
    await forgetPreviousRead(screen.accountId);
    return null;
  }
  return { shown: views.slice(0, SHOWN), more: Math.max(0, views.length - SHOWN) };
}
