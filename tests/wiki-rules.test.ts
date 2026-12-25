import { describe, expect, it } from "vitest";

import { gameRules } from "@/infra/wiki/rules";

import { buildKavatCodes, buildMastery, buildRules, buildRelicOdds } from "../scripts/wiki-rules";

const PAGES = {
  mastery: [
    "*Ranking [[Weapons]], [[Kitgun]] Chambers will earn '''100''' mastery points for each rank gained up to Rank 30 for a total of '''3,000'''.",
    "**The {{Weapon|Paracesis}}, and all [[Kuva (Variant)|Kuva]] weapons can exceed Rank 30 until they reach Rank 40 at 5 Forma, totaling '''4,000''' mastery.",
    "*Ranking [[Warframes]] and [[Necramech]]s will earn '''200''' mastery points for each rank gained up to Rank 30 for a total of '''6,000''', or '''8,000''' for a [[Necramech]] that has been polarized 5 times.",
    "**Necramechs can exceed Rank 30 by 2 ranks until they reach Rank 40 at 5 Forma.",
    "*Each rank of a [[Railjack]]'s and [[Drifter]]'s [[Intrinsics]] grants '''1,500''' mastery points.",
    "*Mastery points needed for each rank, up to MR 30, is calculated by the formula: 2,500 {{mul}} (Rank<sup>2</sup>).",
    "*Legendary ranks require 147,500 mastery points per rank, for a total of 885,000 for all 6. The grand total",
    "| railjackIntrinsics = 50",
    "| drifterIntrinsics  = 40",
  ].join("\n"),
  affinity:
    "a Warframe or Companion needs 1000&nbsp;{{mul}} level<sup>2</sup> Affinity in total. A weapon needs half that amount.",
  codes: [
    '|- data-rowid="Khora Chassis"',
    "|{{WF|Khora}} Chassis || Component || {{StoreTableCell|5|{{PAGENAME}}}}",
    '|- data-rowid="Smeeta Kavat"',
    "|{{Companion|Smeeta Kavat}} || [[Companion]] || {{StoreTableCell|10|{{PAGENAME}}}}",
  ].join("\n"),
  relics: [
    "| Intact (default)",
    "| 0 || 76% (25.33%) || 22% (11%) || 2%",
    "|-",
    "| Radiant",
    "| 100 || 50% (16.67%) || 40% (20%) || 10%",
  ].join("\n"),
  steelPath: [
    "*[[Enemy]] [[Enemy Level Scaling|Level]] +100 (Only +50 On [[Archwing]] / [[Railjack]])",
    "*+100% [[Resource]] Drop Chance",
    "*+100% [[Mod]] Drop Chance (excluded from [[Railjack]])",
  ].join("\n"),
  invasion: "commit to a single side to earn battle pay by completing 3 missions.",
  pulses: "All players' Search Pulses are set to 5 on every [[Weekly Reset]].",
  archonHunt:
    "Archon Hunts reset weekly at Monday 00:00 UTC.\n*Archon Hunts are three-stage missions in a similar vein as [[Sortie]]s.",
  circuit: "[[Incarnon Genesis]] Adapters for the week as the Tier 5 and 10 rewards.",
  gilding: "the desired Predasite must first be leveled up to Rank 30.",
  helminth: "After 24 hours, the same cyst will appear on the newly infected Warframe.",
  anniversary: "|13th [[Anniversary]]<br />March 13, 2026",
};

describe("the rules read from the wiki", () => {
  it("reads every rule, as the vendored file has them", () => {
    const { kavatCodes, ...rest } = buildRules(PAGES);
    const { kavatCodes: vendored, ...kept } = gameRules();
    expect(rest).toEqual(kept);
    expect(vendored).toMatchObject(kavatCodes);
  });

  it.each(Object.keys(PAGES) as (keyof typeof PAGES)[])("stops when %s says it no more", (page) => {
    expect(() => buildRules({ ...PAGES, [page]: "" })).toThrow();
  });

  it("names what the page no longer says", () => {
    expect(() => buildMastery(PAGES.mastery.replace("grants", "gives"), PAGES.affinity)).toThrow(
      "Mastery Rank no longer says what an Intrinsic rank gives",
    );
  });

  it("reads the codes of each companion, not of what is built", () => {
    expect(buildKavatCodes(PAGES.codes)).toEqual({ "Smeeta Kavat": 10 });
  });

  it("reads one item's odds, not the whole rarity's", () => {
    expect(buildRelicOdds(PAGES.relics)["Common"]).toEqual({ intact: 25.33, radiant: 16.67 });
  });
});
