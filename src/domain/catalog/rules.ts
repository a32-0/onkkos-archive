import { z } from "zod";

const gear = z.object({ maxRank: z.number(), points: z.number() });
const odds = z.object({ intact: z.number(), radiant: z.number() });

const rules = z.object({
  mastery: z.object({
    weapon: gear,
    forty: gear,
    warframe: gear,
    necramech: gear,
    intrinsic: z.number(),
    intrinsicRanks: z.number(),
    ranks: z.object({
      step: z.number(),
      lastPlain: z.number(),
      legendaryStep: z.number(),
      highest: z.number(),
    }),
    affinity: z.object({ warframe: z.number(), weapon: z.number() }),
  }),
  kavatCodes: z.record(z.string(), z.number()),
  relicOdds: z.record(z.string(), odds),
  steelPath: z.object({ levels: z.number(), drops: z.number() }),
  weekly: z.object({
    pulses: z.number(),
    stages: z.number(),
    day: z.string(),
    time: z.string(),
  }),
  invasionMissions: z.number(),
  incarnonTiers: z.array(z.number()).min(1),
  gildRank: z.number(),
  cystHours: z.number(),
  anniversaryMonth: z.string(),
});

export type GameRules = z.infer<typeof rules>;
export type MasteryRules = GameRules["mastery"];
export type SteelPathRules = GameRules["steelPath"];

export function normalizeRules(input: unknown): GameRules {
  return rules.parse(input);
}
