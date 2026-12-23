interface PlayedNode {
  node: string;
  mission: string | null;
  boss: string | null;
  caches: boolean;
}

const CACHES_PAGE = "Resource Cache";
const ASSASSINATION = "Assassination";

const MISSION_PAGES: Readonly<Record<string, string>> = {
  "Skirmish + Assassinate": "Skirmish",
};

const EXCEPTIONS: Readonly<Record<string, string>> = {
  Antitoxin: "Antitoxin (Mod)",
  Intrinsics: "Railjack/Intrinsics",
  "Kuva Lich Agor Rok": "Agor Rok",
  "Lt Lech Kril": "Lieutenant Lech Kril",
  "Profit-Taker": "Profit-Taker Orb",
  Sanctuary: "Sanctuary (Mod)",
  "Vox Solaris": "Vox Solaris (Syndicate)",
};

const FOES: Readonly<Record<string, string>> = {
  Carrier: "Carrier (Enemy)",
  Erra: "Erra (Character)",
};

const PLACES: Readonly<Record<string, string>> = {
  Sanctuary: "Sanctuary Onslaught",
};

const ASSASSINATE = / Assassinate$/;

const MODES: readonly (readonly [RegExp, string])[] = [
  [/\bTeam Annihilation$/, "Team Annihilation"],
  [/\bAnnihilation$/, "Annihilation"],
  [/\bCephalon Capture$/, "Cephalon Capture"],
  [/^Lunaro Arena$/, "Lunaro"],
  [/^Deep Archimedea\b/, "Deep Archimedea"],
  [/^Temporal Archimedea\b/, "Temporal Archimedea"],
  [/^The Descendia\b/, "The Descendia"],
  [/^The Icebind\b/, "The Icebind"],
  [/\bGranum Void$/, "Granum Void"],
  [/^Duviri .*Undercroft\b/, "Undercroft"],
  [/^Duviri Circuit\b/, "The Circuit"],
  [/^Duviri Full Experience\b/, "The Duviri Experience"],
  [/^Duviri Murmur\b/, "The Murmur"],
  [/^Nokko: /, "Bounty#Deepmines Bounties"],
  [/^Antivirus Bounty\b/, "Bounty"],
  [/^Faceoff\b/, "Faceoff"],
  [/^Derelict Vault\b/, "Orokin Vault"],
  [/^Void Storm\b/, "Void Storm"],
  [/^Fomorian Sabotage\b/, "Sabotage/Fomorian"],
  [/^Phorid Assassination\b/, "Phorid"],
  [/^Nora's Mix\b/, "Nightwave"],
  [/\bStorage Container$/, "Storage Container"],
];

function modeOf(title: string): string | null {
  return MODES.find(([pattern]) => pattern.test(title))?.[1] ?? null;
}

export function linkTitle(title: string): string {
  return EXCEPTIONS[title] ?? modeOf(title) ?? title.replace(ASSASSINATE, "");
}

export function foePage(name: string): string {
  return FOES[name] ?? name;
}

export function placePage(name: string): string {
  return PLACES[name] ?? name;
}

export function playedPage({ node, mission, boss, caches }: PlayedNode): string {
  if (caches) return CACHES_PAGE;
  const mode = modeOf(node);
  if (mode !== null) return mode;
  if (mission === null) return node;
  if (mission === ASSASSINATION && boss !== null) return boss;
  return MISSION_PAGES[mission] ?? mission;
}
