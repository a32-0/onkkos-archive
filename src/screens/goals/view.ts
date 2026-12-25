import { CATALOGUES, GAPS, GOALS } from "@/content/goals";
import type { SteelPathRules } from "@/domain/catalog/rules";
import type { ReachGap } from "@/domain/place/reach";
import { itemRoute, placeRoute, ROUTES } from "@/routes";
import type { IconName } from "@/ui/Icon/glyphs";
import { ICONS } from "@/ui/Icon/language";

import type {
  GoalCardView,
  GoalInput,
  GoalKind,
  MilestoneRowView,
  SearchInput,
  SearchRow,
} from "./state";

const FROM = "goal";
const SHOWN = 8;

const GOAL_ICONS: Readonly<Record<string, IconName>> = {
  unlock_next_planet: ICONS.goal.planet,
  build_necramech: ICONS.category.necramech,
  build_helminth: ICONS.goal.helminth,
  unlock_1999: ICONS.goal.quest,
  play_new_war: ICONS.goal.newWar,
  play_jade_shadows: ICONS.goal.jadeShadows,
  hunt_archon: ICONS.goal.archon,
  unlock_steel_path: ICONS.goal.mode,
  play_constellations: ICONS.goal.constellations,
  hunt_kuva_lich: ICONS.goal.lich,
  play_tau: ICONS.goal.tau,
};

const KIND_ICONS: Readonly<Record<GoalKind, IconName>> = {
  planet: ICONS.goal.planet,
  necramech: ICONS.category.necramech,
  quest: ICONS.goal.quest,
  item: ICONS.goal.item,
  lich: ICONS.goal.lich,
  mode: ICONS.goal.mode,
};

function cardWords(
  goal: GoalInput,
  steelPath: SteelPathRules,
): { title: string; line: string } | null {
  if (goal.id === "unlock_next_planet") {
    const card = GOALS.cards.unlock_next_planet;
    return goal.junction
      ? { title: card.title, line: card.line(goal.junction.from, goal.junction.to) }
      : null;
  }
  if (goal.id in GOALS.cards && goal.id !== "unlock_next_planet") {
    const { title, line } =
      GOALS.cards[goal.id as Exclude<keyof typeof GOALS.cards, "unlock_next_planet">];
    return { title, line: typeof line === "string" ? line : line(steelPath) };
  }
  return null;
}

function iconOf(goal: GoalInput): IconName {
  return GOAL_ICONS[goal.id] ?? KIND_ICONS[goal.kind];
}

export function goalCards(goals: readonly GoalInput[], steelPath: SteelPathRules): GoalCardView[] {
  return goals.flatMap((goal) => {
    const words = cardWords(goal, steelPath);
    return words ? [{ id: goal.id, href: goal.href, icon: iconOf(goal), ...words }] : [];
  });
}

export function milestoneRows(
  done: readonly GoalInput[],
  steelPath: SteelPathRules,
): MilestoneRowView[] {
  return done.flatMap((goal) => {
    if (goal.id === "unlock_next_planet") {
      const card = GOALS.cards.unlock_next_planet;
      return [
        {
          id: goal.id,
          href: goal.href,
          icon: iconOf(goal),
          title: card.title,
          line: GOALS.milestones.planetDone,
        },
      ];
    }
    const words = cardWords(goal, steelPath);
    return words ? [{ id: goal.id, href: goal.href, icon: iconOf(goal), ...words }] : [];
  });
}

function gapWords(gap: ReachGap): string {
  if (gap.kind === "rank") return GAPS.rank(gap.need, gap.have);
  if (gap.kind === "junction") return GAPS.junction(gap.from, gap.to);
  return GAPS.clan;
}

function hrefOf(hit: SearchInput): string {
  if (hit.kind === "place") return hit.system ? placeRoute(hit.system, hit.name) : ROUTES.system;
  return itemRoute(hit.name, FROM, hit.gap ? "steps" : undefined);
}

export function orderedInputs(hits: readonly SearchInput[]): SearchInput[] {
  return [...hits].sort((a, b) => b.score - a.score || Number(!!a.gap) - Number(!!b.gap));
}

export function suggestionRows(hits: readonly SearchInput[]): SearchRow[] {
  return searchRows(orderedInputs(hits).slice(0, SHOWN));
}

export function searchRows(hits: readonly SearchInput[]): SearchRow[] {
  return hits.map((hit) => {
    const catalogue = CATALOGUES[hit.catalogue];
    return {
      value: `${hit.kind}:${hit.name}`,
      name: hit.name,
      catalogue: hit.gap ? GAPS.join(catalogue, gapWords(hit.gap)) : catalogue,
      art: hit.art,
      ...(hit.kind === "place" && { round: true, orb: hit.orb ?? null }),
      href: hrefOf(hit),
    };
  });
}
