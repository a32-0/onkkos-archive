import { ITEM } from "@/content/item";
import type { Phrase } from "@/domain/catalog/checks";
import type { IconName } from "@/ui/Icon/glyphs";
import { ICONS } from "@/ui/Icon/language";

import { titled } from "../summary/lines";

const VOID = "Void";
const NIGHTWAVE = "Nightwave";
const JOIN = " · ";

const BY_PHRASE: Readonly<Partial<Record<Phrase["say"], IconName>>> = {
  playTitle: ICONS.route.mission,
  anyMissionTitle: ICONS.route.mission,
  cachesTitle: ICONS.route.mission,
  reachTitle: ICONS.route.mission,
  junctionTitle: ICONS.route.mission,
  enigmaTitle: ICONS.route.mission,
  raceTitle: ICONS.route.mission,
  challengeTitle: ICONS.route.mission,
  playBountiesTitle: ICONS.route.bounty,
  bountyTitle: ICONS.route.bounty,
  phaseTitle: ICONS.route.bounty,
  defeatTitle: ICONS.route.enemy,
  openRelicTitle: ICONS.route.relic,
  openVoidRelicTitle: ICONS.route.relic,
  resurgenceRelicTitle: ICONS.route.relic,
  vaultedTitle: ICONS.route.vaulted,
  unavailableTitle: ICONS.route.vaulted,
  marketTitle: ICONS.route.market,
  buyTitle: ICONS.route.market,
  primeAccessTitle: ICONS.route.market,
  vendorTitle: ICONS.route.vendor,
  vendorBlueprintTitle: ICONS.route.vendor,
  curatedVendorTitle: ICONS.route.vendor,
  copiesTitle: ICONS.route.vendor,
  varziaTitle: ICONS.route.vendor,
  ayaTitle: ICONS.route.vendor,
  wholeTitle: ICONS.route.vendor,
  rankTitle: ICONS.route.syndicate,
  researchTitle: ICONS.route.research,
  foundryTitle: ICONS.route.foundry,
  baroTitle: ICONS.route.baro,
  invasionTitle: ICONS.route.invasion,
  questTitle: ICONS.goal.quest,
  questRewardTitle: ICONS.goal.quest,
  questStartTitle: ICONS.goal.quest,
  modeStartTitle: ICONS.goal.mode,
  vanquishTitle: ICONS.goal.lich,
  findTitle: ICONS.goal.lich,
  tradeTitle: ICONS.goal.lich,
  adversaryTitle: ICONS.goal.lich,
  nemesisTitle: ICONS.goal.lich,
  visitSonTitle: ICONS.route.vendor,
  mutagenTitle: ICONS.route.vendor,
  antigenTitle: ICONS.route.vendor,
  returnTitle: ICONS.route.vendor,
  marketTitle2: ICONS.route.market,
  circuitModeTitle: ICONS.route.endless,
  dojoTitle: ICONS.route.research,
  dropTitle: ICONS.route.enemy,
  tradePlayerTitle: ICONS.route.trade,
  nightwaveTitle: ICONS.route.nightwave,
  houndTitle: ICONS.route.companion,
  existingKavatTitle: ICONS.route.companion,
  breedTitle: ICONS.route.companion,
  useIncubatorTitle: ICONS.route.companion,
  imprintTitle: ICONS.route.companion,
  captureTitle: ICONS.route.companion,
  bundledTitle: ICONS.route.companion,
};

const HUB_TIER = / Bounty, Tier (\d+)$/;
const STEEL_PATH_BOUNTY = / Bounty \(Steel Path\)$/;

const NONE: ReadonlySet<string> = new Set();

export function routeIcon(title: Phrase, syndicates = NONE): IconName {
  if (title.say === "openRelicTitle" && title.vaulted) return ICONS.route.vaulted;
  if ("vendor" in title && BY_PHRASE[title.say] === ICONS.route.vendor) {
    if (title.vendor === NIGHTWAVE) return ICONS.route.nightwave;
    return title.vendor !== null && syndicates.has(title.vendor)
      ? ICONS.route.syndicate
      : ICONS.route.vendor;
  }
  return BY_PHRASE[title.say] ?? ICONS.route.told;
}

function lead(place: string): string {
  const [first = ""] = place.split(JOIN);
  return first;
}

function rest(place: string, head: string): string {
  return place.startsWith(`${head}${JOIN}`) ? place.slice(head.length + JOIN.length) : "";
}

function bountyLine(title: Extract<Phrase, { say: "bountyTitle" }>): string {
  const tier = HUB_TIER.exec(title.tier)?.[1];
  if (tier) return ITEM.route.bountyTier(tier);
  if (STEEL_PATH_BOUNTY.test(title.tier)) return ITEM.route.steelPathBounty;
  return ITEM.route.bounty(title.low, title.high, title.tier);
}

export function routeWords(title: Phrase, place: string): { title: string; line: string } {
  switch (title.say) {
    case "anyMissionTitle":
      return {
        title: title.place === VOID ? `The ${VOID}` : title.place,
        line: ITEM.route.anyMission,
      };
    case "playTitle":
      return lead(place).startsWith(title.node)
        ? { title: lead(place), line: rest(place, lead(place)) }
        : { title: title.node, line: place };
    case "playBountiesTitle":
      return { title: title.place, line: ITEM.route.bounties };
    case "bountyTitle":
      return place
        ? { title: lead(place), line: bountyLine(title) }
        : { title: titled(title), line: "" };
    case "foundryTitle":
      return { title: ITEM.route.foundry, line: ITEM.route.fromBlueprint };
    case "noRouteTitle":
      return place ? { title: place, line: "" } : { title: titled(title), line: "" };
    default:
      return { title: titled(title), line: place };
  }
}

export function sourceWords(title: Phrase, place: string): { title: string; line: string } {
  switch (title.say) {
    case "openRelicTitle":
      return { title: title.relic, line: title.vaulted ? ITEM.route.vaulted : "" };
    case "vendorTitle":
    case "curatedVendorTitle":
      return { title: title.vendor, line: place };
    case "researchTitle":
      return { title: title.lab, line: "" };
    case "dojoTitle":
      return { title: title.room, line: "" };
    default:
      return routeWords(title, place);
  }
}

const SHORT_ODDS = 16;

export function oddsOf(
  reading: string,
  title: string,
): { odds: string; rotation: string; price: string } {
  if (reading.toLowerCase() === title.toLowerCase()) return { odds: "", rotation: "", price: "" };
  const [odds = "", ...more] = reading.split(JOIN);
  if (odds.length > SHORT_ODDS) return { odds: "", rotation: "", price: reading };
  return { odds, rotation: more.join(JOIN), price: "" };
}
