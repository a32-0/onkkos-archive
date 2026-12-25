import { SHELL } from "./nav";
import { times } from "./numbers";
import { RANK } from "./rank";
import { MAP } from "./system";

type Groups = typeof MAP.groups;

function counted(group: keyof Groups, count: number): string {
  const { one, many } = MAP.groups[group];
  const words = count === 1 ? one : many;
  return `${count} ${group === "warframes" ? words.replace("w", "W") : words}`;
}

export const UNLOCKS = {
  since: "Since your last visit",
  title: (count: number) => `${count} things unlocked`,
  more: (count: number) => `And ${count} more…`,
  states: {
    rank: "New rank",
    milestone: "Milestone reached",
    place: "New on the Star Chart",
    item: "Mastered",
  },
  rank: (rank: number) => (RANK.legendary(rank) ? RANK.name(rank) : SHELL.masteryRank(rank)),
  nextRank: (rank: number) => `${RANK.name(rank)} is next.`,
  highest: "The highest rank there is.",
  seeWay: (rank: number) => `See the way to ${RANK.name(rank)}`,
  goTo: (place: string) => `Go to ${place}`,
  toMaster: (count: number) =>
    count === 1 ? "1 thing to master here." : `${count} things to master here.`,
  allMastered: "Everything here is already mastered.",
  left: (group: keyof Groups, count: number, place: string) =>
    `${counted(group, count)} left on ${place}.`,
  noneLeft: (group: keyof Groups, place: string) =>
    `${MAP.groups[group].name}: nothing left on ${place} at your rank.`,
  seeLeft: (count: number) => (count === 1 ? "See it" : "See them"),
  nextItem: "Find the next one to master.",
  search: "Go to Search",
  milestones: {
    unlock_next_planet: {
      name: "Every planet unlocked",
      line: "You've cleared every junction.",
    },
    build_necramech: {
      name: "Necramech built",
      line: "You can now pilot it in the open landscapes.",
    },
    build_helminth: {
      name: "Helminth built",
      line: "You can now swap one ability of any Warframe.",
    },
    play_new_war: {
      name: "The New War completed",
      line: "The Nataruk bow is yours.",
    },
    play_jade_shadows: {
      name: "Jade Shadows completed",
      line: "Ascension on Uranus is open to you.",
      place: "Uranus",
    },
    play_constellations: {
      name: "Constellations completed",
      line: "Uranus Proxima has Sirius & Orion's parts.",
    },
    unlock_1999: {
      name: "The Hex completed",
      line: "Höllvania is open to you.",
      place: "Höllvania",
    },
    play_tau: {
      name: "Tau completed",
      line: "Fornax and Perita are open to you.",
      place: "Fornax",
    },
    unlock_steel_path: {
      name: "The Steel Path unlocked",
      line: ({ drops }: { drops: number }) =>
        `Enemies are tougher, and drop ${times(drops)} the mods and resources.`,
    },
    hunt_archon: {
      name: "Veilbreaker completed",
      line: "Archon Hunts are open to you, and their Shards raise a Warframe's stats for good.",
    },
    hunt_kuva_lich: {
      name: "First Kuva Lich hunted",
      line: "Its Kuva weapon deals bonus damage of one type.",
    },
  } as Readonly<
    Record<
      string,
      { name: string; line: string | ((rules: { drops: number }) => string); place?: string }
    >
  >,
} as const;
