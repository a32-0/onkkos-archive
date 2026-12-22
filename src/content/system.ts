import { ENGINE } from "./engine";

function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many;
}

export const MAP = {
  view: "View",
  youreOn: "You're on",
  crumb: (system: string, place: string) => `${system} > ${place}`,
  locations: "Locations",
  chooseLocation: "Choose a location",
  toGet: "To get",
  mastered: "Mastered",
  new: "New",
  newItems: "New items",
  stillToMaster: "Still to master here",
  changeLocation: "Change location",
  changeSystem: "Change system",
  itemsMastered: "Items mastered",
  everyPlace: "Every place mastered",
  nothingToMaster: "Nothing to master here",
  nothingToMasterLine: (place: string) => `No Arsenal item comes from ${place}.`,
  fraction: (done: number, total: number) => `${done}/${total}`,
  progress: (place: string) => `Items mastered on ${place}`,
  rank: (rank: number, max: number) => `Rank ${rank}/${max}`,
  arsenal: "Arsenal",
  collection: "Collection",
  groups: {
    warframes: { name: "Warframes", one: "warframe", many: "warframes" },
    primary: { name: "Primary", one: "primary weapon", many: "primary weapons" },
    secondary: { name: "Secondary", one: "secondary weapon", many: "secondary weapons" },
    melee: { name: "Melee", one: "melee weapon", many: "melee weapons" },
    archgun: { name: "Archgun", one: "archgun", many: "archguns" },
    archmelee: { name: "Archmelee", one: "archmelee", many: "archmelees" },
    amp: { name: "Amp", one: "amp", many: "amps" },
    companion: { name: "Companion", one: "companion", many: "companions" },
    necramech: { name: "Necramech", one: "Necramech", many: "Necramechs" },
    archwing: { name: "Archwing", one: "Archwing", many: "Archwings" },
    railjack: { name: "Railjack", one: "Railjack item", many: "Railjack items" },
    resources: { name: "Resources", one: "resource", many: "resources" },
    relics: { name: "Relics", one: "relic", many: "relics" },
    mods: { name: "Mods", one: "mod", many: "mods" },
    arcanes: { name: "Arcanes", one: "arcane", many: "arcanes" },
    incarnons: { name: "Incarnons", one: "Incarnon", many: "Incarnons" },
    ephemera: { name: "Ephemera", one: "Ephemera", many: "Ephemera" },
    honoria: { name: "Honoria", one: "Honoria", many: "Honorias" },
  },
  emptyLens: {
    left: (place: string) => ({
      title: `Nothing left to get on ${place}`,
      line: "You have everything it gives so far. What it adds later shows up here.",
    }),
    mastered: (place: string) => ({
      title: `Nothing mastered on ${place} yet`,
      line: "What you master from this place shows up here.",
    }),
    new: (place: string) => ({
      title: `Nothing new on ${place}`,
      line: "Nothing from this place came out in the update you chose, or after it.",
    }),
  },
  search: "Search a planet, location or celestial body...",
  searchLabel: "Search the places",
  noPlace: "No place by that name",
  noPlaceLine: (system: string, query: string) =>
    `None of ${system}’s places is called “${query}”. Try another system.`,
  startHere: "Start here",
  junctionGap: (from: string, to: string) => `Clear ${ENGINE.junctionAt(from, to)}, to reach it.`,
  clanGap: "Join a clan to enter its Dojo.",
  morePlaces: (count: number, next: { from: string; to: string } | null, clan: boolean) =>
    next === null
      ? `Join a clan to open ${plural(count, "it", "them")}.`
      : clan
        ? `Clear the junctions and join a clan. Next: ${ENGINE.junctionAt(next.from, next.to)}.`
        : `Clear ${ENGINE.junctionAt(next.from, next.to)}, to open the next.`,
  systems: "Systems",
  chooseSystem: "Choose a system",
  switchAnyTime: "You can switch at any time.",
  soon: "Soon™",
  moreSystems: (count: number) => `${plural(count, "It opens", "They open")} as you go further.`,
} as const;
