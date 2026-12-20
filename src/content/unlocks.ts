import { SHELL } from "./nav";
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
    `${MAP.groups[group].name}: nothing left on ${place}.`,
  seeLeft: (count: number) => (count === 1 ? "See it" : "See them"),
  nextItem: "Find the next one to master.",
  nextMilestone: "See what comes next.",
  search: "Go to Search",
  openings: {
    play_tau: { place: "Fornax", line: "Fornax and Perita are open to you." },
    unlock_1999: { place: "Höllvania", line: "Höllvania is open to you." },
  } as Readonly<Record<string, { place: string; line: string }>>,
} as const;
