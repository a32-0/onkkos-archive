import type { MasteryRules } from "@/domain/catalog/rules";

const PLEXUS = "/Lotus/Types/Game/CrewShip/RailJack/DefaultHarness";
const MODULAR = "Pistols";
const MODULAR_SUIT = /^\/Lotus\/Types\/(?:Friendly\/Pets|Vehicles\/Hoverboard)\//;
const UNMARKED_WEAPON =
  /^\/Lotus\/Weapons\/(?:.+\/OperatorAmplifiers\/.+Barrel[^/]*|.+\/InfKitGun\/Barrels\/.+)$/;
const GILDED = [
  /^\/Lotus\/Weapons\/(?!.*\/SentTrainingAmplifier\/).+\/OperatorAmplifiers\/.+Barrel[^/]*$/,
  /^\/Lotus\/Weapons\/.+\/(?:InfKitGun|SUModularSecondarySet\d+)\/Barrels?\//,
  /^\/Lotus\/Weapons\/Ostron\/Melee\/ModularMelee[^/]*\/Tips?\//,
  /^\/Lotus\/Types\/Friendly\/Pets\/(?:CreaturePets\/|(?:Moa|Zanuka)Pets\/(?:Moa|Zanuka)PetParts\/)/,
];
const SPECIAL = "SpecialItems";
const PETS = "Pets";

export interface MasterySource {
  uniqueName?: string;
  category?: string;
  productCategory?: string;
  masterable?: boolean;
  maxLevelCap?: number;
}

export function affinityFactor(
  item: MasterySource,
  { affinity: { warframe, weapon } }: MasteryRules,
): number {
  switch (item.productCategory) {
    case MODULAR:
      return MODULAR_SUIT.test(item.uniqueName ?? "") ? warframe : weapon;
    case SPECIAL:
      return item.category === PETS ? warframe : weapon;
    case "Suits":
    case "MechSuits":
    case "SpaceSuits":
    case "Sentinels":
    case "KubrowPets":
      return warframe;
    default:
      return weapon;
  }
}

export function maxRankOf(
  { maxLevelCap, productCategory }: MasterySource,
  { necramech, weapon }: MasteryRules,
): number {
  if (maxLevelCap && maxLevelCap > 0) return maxLevelCap;
  return productCategory === "MechSuits" ? necramech.maxRank : weapon.maxRank;
}

export function rankFromXp(xp: number, factor: number, maxRank: number): number {
  if (!Number.isFinite(xp) || xp <= 0) return 0;
  return Math.min(maxRank, Math.floor(Math.sqrt(xp / factor)));
}

export interface MasteryWeight {
  factor: number;
  maxRank: number;
  gilded: boolean;
}

function givesMastery(item: MasterySource): boolean {
  if (item.productCategory === SPECIAL) return item.category === PETS;
  if (item.masterable === true) return true;
  return item.productCategory === MODULAR && UNMARKED_WEAPON.test(item.uniqueName ?? "");
}

export function masteryWeights(
  raw: readonly (MasterySource & { uniqueName: string })[],
  rules: MasteryRules,
): Map<string, MasteryWeight> {
  const weights = new Map<string, MasteryWeight>([
    [PLEXUS, { factor: rules.affinity.warframe, maxRank: rules.warframe.maxRank, gilded: false }],
  ]);
  for (const item of raw) {
    if (!givesMastery(item) || weights.has(item.uniqueName)) continue;
    weights.set(item.uniqueName, {
      factor: affinityFactor(item, rules),
      maxRank: maxRankOf(item, rules),
      gilded: GILDED.some((path) => path.test(item.uniqueName)),
    });
  }
  return weights;
}
