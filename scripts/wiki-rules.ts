const WEAPON = /^\*Ranking \[\[Weapons\]\].*?up to Rank (\d+) for a total of '''([\d,]+)'''/m;
const FORTY =
  /^\*\*.*\[\[Kuva \(Variant\)\|Kuva\]\].*?until they reach Rank (\d+) at \d+ Forma, totaling '''([\d,]+)'''/m;
const WARFRAME = /^\*Ranking \[\[Warframes\]\].*?up to Rank (\d+) for a total of '''([\d,]+)'''/m;
const NECRAMECH_POINTS =
  /^\*Ranking \[\[Warframes\]\].*?or '''([\d,]+)''' for a \[\[Necramech\]\]/m;
const NECRAMECH_RANK = /^\*\*Necramechs can exceed.*?until they reach Rank (\d+)/m;
const INTRINSIC = /^\*Each rank of a .*?\[\[Intrinsics\]\] grants '''([\d,]+)'''/m;
const CODES =
  /^\|- data-rowid="[^"]+"\n\|\{\{Companion\|([^}|]+)\}\} \|\| \[\[Companion\]\] \|\| \{\{StoreTableCell\|([\d,]+)\|/gm;

const PLAIN_RANKS =
  /^\*Mastery points needed for each rank, up to MR (\d+), is calculated by the formula: ([\d,]+) /m;
const LEGENDARY =
  /^\*Legendary ranks require ([\d,]+) mastery points per rank, for a total of [\d,]+ for all (\d+)\./m;
const INTRINSIC_RANKS = /^\| (?:railjack|drifter)Intrinsics\s*= (\d+)$/gm;
const AFFINITY =
  /a Warframe or Companion needs ([\d,]+)&nbsp;\{\{mul\}\} level<sup>2<\/sup> Affinity in total\. A weapon needs half that amount\./;
const RELIC_ODDS =
  /^\| (Intact|Radiant)(?: \(default\))?\n\| \d+ \|\| [\d.]+% \(([\d.]+)%\) \|\| [\d.]+% \(([\d.]+)%\) \|\| ([\d.]+)%$/gm;
const STEEL_LEVELS = /^\*\[\[Enemy\]\] \[\[Enemy Level Scaling\|Level\]\] \+(\d+)/m;
const STEEL_RESOURCES = /\+(\d+)% \[\[Resource\]\] Drop Chance/;
const STEEL_MODS = /\+(\d+)% \[\[Mod\]\] Drop Chance/;
const INVASION = /to earn battle pay by completing (\d+) missions/;
const PULSES = /Search Pulses are set to (\d+) on every \[\[Weekly Reset\]\]/;
const RESET = /reset weekly at (\w+day) (\d\d:\d\d UTC)/;
const STAGES = /Archon Hunts are (\w+)-stage missions/;
const INCARNON_TIERS = /Adapters for the week as the Tier (\d+) and (\d+) rewards/;
const GILD = /must first be leveled up to Rank (\d+)/;
const CYST = /After (\d+) hours, the same cyst will appear/;
const MONTH = /\[\[Anniversary\]\]<br \/>([A-Z][a-z]+) \d+, \d{4}/g;

const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

export const RULE_PAGES = {
  mastery: "Mastery Rank",
  affinity: "Affinity",
  codes: "Kavat Genetic Code",
  relics: "Void Relic",
  steelPath: "The Steel Path",
  invasion: "Invasion",
  pulses: "Search Pulse",
  archonHunt: "Archon Hunt",
  circuit: "The Circuit",
  gilding: "Predasite",
  helminth: "Helminth",
  anniversary: "Anniversary",
} as const;

type RulePages = Readonly<Record<keyof typeof RULE_PAGES, string>>;

function amount(text: string): number {
  return Number(text.replaceAll(",", ""));
}

function told(
  page: keyof typeof RULE_PAGES,
  wikitext: string,
  pattern: RegExp,
  what: string,
): string[] {
  const found = pattern.exec(wikitext);
  if (!found) throw new Error(`${RULE_PAGES[page]} no longer says ${what}`);
  return found.slice(1);
}

export function buildMastery(wikitext: string, affinityText: string) {
  const read = (pattern: RegExp, what: string) =>
    told("mastery", wikitext, pattern, what).map(amount);
  const gear = (pattern: RegExp, what: string) => {
    const [maxRank = 0, points = 0] = read(pattern, what);
    return { maxRank, points };
  };
  const [necramechPoints = 0] = read(NECRAMECH_POINTS, "what a Necramech gives");
  const [necramechRank = 0] = read(NECRAMECH_RANK, "a Necramech's last rank");
  const [intrinsic = 0] = read(INTRINSIC, "what an Intrinsic rank gives");
  const [lastPlain = 0, step = 0] = read(PLAIN_RANKS, "what a rank asks for");
  const [legendaryStep = 0, legendaryRanks = 0] = read(LEGENDARY, "what a Legendary rank asks for");
  const trees = [...wikitext.matchAll(INTRINSIC_RANKS)].map(([, ranks = ""]) => amount(ranks));
  if (trees.length !== 2) throw new Error("Mastery Rank no longer counts the Intrinsic ranks");
  const [affinity = ""] = told("affinity", affinityText, AFFINITY, "what a level asks for");
  return {
    weapon: gear(WEAPON, "what a weapon gives"),
    forty: gear(FORTY, "what a weapon that goes past rank 30 gives"),
    warframe: gear(WARFRAME, "what a Warframe gives"),
    necramech: { maxRank: necramechRank, points: necramechPoints },
    intrinsic,
    intrinsicRanks: trees.reduce((sum, ranks) => sum + ranks, 0),
    ranks: { step, lastPlain, legendaryStep, highest: lastPlain + legendaryRanks },
    affinity: { warframe: amount(affinity), weapon: amount(affinity) / 2 },
  };
}

export function buildKavatCodes(wikitext: string): Record<string, number> {
  const codes = Object.fromEntries(
    [...wikitext.matchAll(CODES)].map(([, companion = "", count = ""]) => [
      companion,
      amount(count),
    ]),
  );
  if (Object.keys(codes).length === 0) {
    throw new Error("Kavat Genetic Code lists no companion");
  }
  return codes;
}

export function buildRelicOdds(wikitext: string) {
  const rows = new Map(
    [...wikitext.matchAll(RELIC_ODDS)].map(([, quality = "", ...odds]) => [
      quality,
      odds.map(Number),
    ]),
  );
  const intact = rows.get("Intact");
  const radiant = rows.get("Radiant");
  if (!intact || !radiant) throw new Error("Void Relic no longer lists its drop chances");
  return Object.fromEntries(
    ["Common", "Uncommon", "Rare"].map((rarity, index) => [
      rarity,
      { intact: intact[index] ?? 0, radiant: radiant[index] ?? 0 },
    ]),
  );
}

function buildSteelPath(wikitext: string) {
  const read = (pattern: RegExp, what: string) =>
    amount(told("steelPath", wikitext, pattern, what)[0] ?? "");
  const resources = read(STEEL_RESOURCES, "how many more resources drop");
  const mods = read(STEEL_MODS, "how many more mods drop");
  if (resources !== mods) throw new Error("The Steel Path's resources and mods no longer match");
  return { levels: read(STEEL_LEVELS, "how much higher enemies are"), drops: 1 + resources / 100 };
}

function buildWeekly(pages: RulePages) {
  const [pulses = ""] = told("pulses", pages.pulses, PULSES, "how many come each week");
  const [day = "", time = ""] = told("archonHunt", pages.archonHunt, RESET, "when it resets");
  const [stages = ""] = told("archonHunt", pages.archonHunt, STAGES, "how many stages it has");
  const count = NUMBERS.indexOf(stages);
  if (count < 1) throw new Error(`Archon Hunt has "${stages}" stages, not a number I know`);
  return { pulses: amount(pulses), stages: count, day, time };
}

function buildAnniversary(wikitext: string): string {
  const months = [...wikitext.matchAll(MONTH)].map(([, month = ""]) => month);
  const last = months.at(-1);
  if (last === undefined) throw new Error("Anniversary no longer dates its alerts");
  return last;
}

export function buildRules(pages: RulePages) {
  const number = (page: keyof RulePages, pattern: RegExp, what: string) =>
    amount(told(page, pages[page], pattern, what)[0] ?? "");
  return {
    mastery: buildMastery(pages.mastery, pages.affinity),
    kavatCodes: buildKavatCodes(pages.codes),
    relicOdds: buildRelicOdds(pages.relics),
    steelPath: buildSteelPath(pages.steelPath),
    weekly: buildWeekly(pages),
    invasionMissions: number("invasion", INVASION, "how many missions earn its reward"),
    incarnonTiers: told("circuit", pages.circuit, INCARNON_TIERS, "which tiers give them").map(
      amount,
    ),
    gildRank: number("gilding", GILD, "the rank that gilds"),
    cystHours: number("helminth", CYST, "when the cyst appears"),
    anniversaryMonth: buildAnniversary(pages.anniversary),
  };
}
