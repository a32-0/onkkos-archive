import { briefLine, STEPS as STEP_WORDS } from "@/content/checks";
import { ITEM } from "@/content/item";
import { MOD } from "@/content/mod";
import { MAP } from "@/content/system";
import type { Part } from "@/domain/catalog/checks";
import type { BriefLine } from "@/domain/catalog/summary";
import { itemRoute, placeRoute, type ItemView } from "@/routes";
import type { BuiltIntoChip } from "@/ui/BuiltInto/BuiltInto";
import type { IconName } from "@/ui/Icon/glyphs";
import type { ItemHeroState } from "@/ui/ItemHero/ItemHero";

import { openedFrom, tabHome } from "../shell/tabs";
import { oddsOf, routeIcon, routeWords, sourceWords } from "./routes";
import { stepsView } from "./steps/view";
import { detailOf, tileLines, titled } from "../summary/lines";
import type {
  ItemFacts,
  ItemPageView,
  ItemRowView,
  ItemSectionView,
  RouteRowView,
  ModFactsView,
  ModPageView,
} from "./state";
import { ICONS } from "@/ui/Icon/language";

const NO_PARTS: readonly Part[] = [];
const STEPS = "steps";
const SUMMARY = "summary";

function isAsked(asked: string | null): asked is ItemView {
  return asked === STEPS || asked === SUMMARY;
}

export function initialView(asked: string | null, beyond: boolean): ItemView {
  if (isAsked(asked)) return asked;
  return beyond ? STEPS : SUMMARY;
}

export function heroState(facts: ItemFacts): ItemHeroState {
  const { state } = facts;
  if (facts.collectible || facts.quest) return { kind: "none" };
  if (state.kind === "done") return { kind: "mastered", label: MAP.mastered };
  if (state.kind === "ranked") return { kind: "rank", label: MAP.rank(state.rank, state.max) };
  if (state.kind === "absent") return { kind: facts.prime ? "prime" : "absent" };
  return { kind: "none" };
}

function wordsOf(facts: ItemFacts, line: BriefLine): { reading: string; place: string } {
  const own = line.thing === null ? undefined : facts.lines[line.thing];
  const told = own ? tileLines(own.reading, own.where) : tileLines(line.reading, line.where);
  const words =
    told.reading || told.place ? told : { reading: "", place: detailOf(line.detail) ?? "" };
  const repeats = (text: string) => line.place !== null && text === line.place;
  return {
    reading: repeats(words.reading) ? "" : words.reading,
    place: repeats(words.place) ? "" : words.place,
  };
}

function routeOf(facts: ItemFacts, line: BriefLine, from: string): RouteRowView {
  const words = wordsOf(facts, line);
  const named = routeWords(line.title, words.place);
  const title = line.optional ? STEP_WORDS.optional(named.title) : named.title;
  return {
    key: line.id,
    icon: routeIcon(line.title, facts.syndicates),
    title,
    line: title.toLowerCase().includes(named.line.toLowerCase()) ? "" : named.line,
    ...oddsOf(words.reading, title),
    ...(line.thing !== null && { href: itemRoute(line.thing, from) }),
  };
}

function sourceOf(facts: ItemFacts, line: BriefLine, several: boolean): RouteRowView {
  const { place } = tileLines(NO_PARTS, line.where);
  const named = sourceWords(line.title, place);
  const activity = named.title.toLowerCase().includes(named.line.toLowerCase()) ? "" : named.line;
  const gives = several ? (line.gives ?? []).map(titled).join(", ") : "";
  return {
    key: line.id,
    icon: routeIcon(line.title, facts.syndicates),
    title: named.title,
    line: briefLine([gives, activity]),
    odds: "",
    rotation: "",
    price: "",
  };
}

function rowOf(facts: ItemFacts, line: BriefLine, from: string, blueprint: boolean): ItemRowView {
  const words = wordsOf(facts, line);
  return {
    key: line.id,
    name: line.optional ? STEP_WORDS.optional(titled(line.title)) : titled(line.title),
    reading: words.reading,
    place: words.place,
    art: line.imageUrl,
    ...(blueprint && { blueprint: facts.blueprint }),
    ...(blueprint
      ? { href: itemRoute(facts.name, from, STEPS, line.id) }
      : line.thing !== null && { href: itemRoute(line.thing, from) }),
  };
}

function sectionsOf(facts: ItemFacts, from: string): ItemSectionView[] {
  return facts.blocks.map((block) =>
    block.id === "how"
      ? {
          id: block.id,
          title: titled(block.title),
          rows: [],
          routes: block.lines.map((line) =>
            line.gives ? sourceOf(facts, line, block.lines.length > 1) : routeOf(facts, line, from),
          ),
        }
      : {
          id: block.id,
          title: titled(block.title),
          rows: block.lines.map((line) => rowOf(facts, line, from, block.id === "blueprints")),
          routes: null,
        },
  );
}

function kickerOf(facts: ItemFacts): string {
  if (facts.mode) return ITEM.mode;
  if (facts.quest) return ITEM.quest;
  if (facts.mod?.category) return ITEM.modKicker(facts.mod.category);
  const named = facts.type === null ? undefined : ITEM.types[facts.type];
  if (named) return named;
  if (facts.group) return ITEM.kicker[facts.group];
  return facts.type !== null && !ITEM.plainTypes.includes(facts.type) ? facts.type : "";
}

export function builtIntoChips(facts: ItemFacts, from: string): BuiltIntoChip[] {
  if (facts.builtInto.every((recipe) => recipe.done)) return [];
  return facts.builtInto.map((recipe) => ({
    key: recipe.name,
    label: ITEM.builtIntoChip(recipe.name, recipe.count),
    icon: recipe.icon,
    state: recipe.done ? "done" : "default",
    href: itemRoute(recipe.name, from),
  }));
}

export function itemPage(
  facts: ItemFacts,
  from: string | null,
  asked: string | null,
): ItemPageView {
  const tab = openedFrom(from);
  const origin = from ?? "";
  const kicker = kickerOf(facts);
  const state = facts.state.kind;
  return {
    title: facts.mode
      ? ITEM.modes
      : facts.quest
        ? ITEM.quests
        : facts.group
          ? MAP.groups[facts.group].name
          : facts.name,
    back: tabHome(tab),
    tab,
    kicker,
    name: facts.name,
    description: facts.description,
    wiki:
      facts.description && facts.wikiUrl ? { href: facts.wikiUrl, label: STEP_WORDS.wiki } : null,
    art: facts.art,
    hero: heroState(facts),
    owned: !facts.collectible && !facts.quest && (state === "done" || state === "ranked"),
    crumb: facts.place && {
      href: placeRoute(facts.place.system, facts.place.place),
      place: MAP.crumb(facts.place.systemName, facts.place.place),
      orb: facts.place.orb,
    },
    view: initialView(asked, facts.beyond),
    asked: isAsked(asked),
    hrefs: {
      summary: itemRoute(facts.name, origin, SUMMARY),
      steps: itemRoute(facts.name, origin, STEPS),
    },
    sections: sectionsOf(facts, origin),
    steps: stepsView(facts.steps, facts.name, origin),
    builtInto: builtIntoChips(facts, origin),
    mod: facts.mod && modPage(facts.mod, facts),
  };
}

function modIcon(family: string): IconName {
  return family in ICONS.mod ? ICONS.mod[family as keyof typeof ICONS.mod] : ICONS.mod.utility;
}

function modPage(mod: ModFactsView, facts: Pick<ItemFacts, "art" | "name">): ModPageView {
  return {
    overview: {
      art: facts.art,
      name: facts.name,
      rarity: mod.rarity,
    },
    title: MOD.whatItDoes,
    effects: mod.effects.map(({ family, ...effect }) => ({
      ...effect,
      icon: modIcon(family),
      example: effect.example && {
        label: MOD.example,
        before: { label: MOD.without, ...effect.example.before },
        after: { label: MOD.withIt, ...effect.example.after },
        line: effect.example.line,
      },
      pairs:
        effect.pairs.length > 0
          ? {
              label: MOD.pairsWith,
              arrow: MOD.makes,
              combos: effect.pairs.map((pair) => ({ meets: pair.with, makes: pair.makes })),
            }
          : null,
    })),
  };
}
