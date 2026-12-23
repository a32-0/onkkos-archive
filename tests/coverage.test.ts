import { describe, expect, it } from "vitest";

import { collectibleStepPlan, stepPlan, type StepPlan } from "@/domain/catalog/checks";
import { collectibleView } from "@/domain/catalog/collectibles";
import { dossier } from "@/domain/catalog/dossier";
import type { RawItem } from "@/domain/catalog/items";
import { proseOnly, thinArsenal } from "@/domain/catalog/review";
import { masteryCatalog, readItems } from "@/infra/catalog/items";

import { testData } from "./helpers";

const data = testData();
const now = Date.UTC(2026, 9, 3);

function rowsOf(plan: StepPlan) {
  return plan.sections.flatMap((one) => one.groups.flatMap((group) => group.rows));
}

describe("every item is answered from data, not prose alone", () => {
  it("gives every arsenal item a route with a detail on every part", () => {
    const thin: string[] = [];
    for (const item of data.arsenal) {
      const plan = stepPlan(data, dossier(item, data.arsenal), { now, masteryRank: 10 });
      if (thinArsenal(plan)) thin.push(item.name);
    }
    expect(thin).toEqual([]);
  });

  it("gives every collectible at least one route with a detail", () => {
    const empty = new Set<string>();
    const thin = [...data.collectibles.values()]
      .filter((collectible) =>
        proseOnly(
          collectibleStepPlan(data, collectibleView(data, collectible, empty, empty), { now }),
        ),
      )
      .map((collectible) => collectible.name);
    expect(thin).toEqual([]);
  });
});

describe("what the sources leave out or fill in", () => {
  it("leaves out a Honoria or an Ephemera no source says how to get", () => {
    for (const name of ["Conquera Honoria"]) {
      expect(data.collectibles.has(name)).toBe(false);
    }
    expect(data.collectibles.has("Big Spender Honoria")).toBe(true);
    expect(data.collectibles.has("Seonang Ephemera")).toBe(true);
    expect(data.collectibles.has("Eskhatos Infinitas Ephemera")).toBe(true);
  });

  it("has everything that gives mastery (BR-84)", () => {
    const known = new Set(
      [...data.arsenal, ...data.collectibles.values()].map((one) => one.uniqueName),
    );
    const out = readItems<RawItem>()
      .filter((item) => masteryCatalog().has(item.uniqueName) && !known.has(item.uniqueName))
      .map((item) => item.name);
    expect(out).toEqual(["Laika", "Mote Prism", "Venari", "Venari Prime"]);
    expect(data.arsenal.some((item) => item.name === "Sirius & Orion")).toBe(true);
  });

  it("leaves out what only gives Standing, and what belongs to a live event (BR-84)", () => {
    for (const name of [
      "Universal Medallion",
      "Exalted Mark",
      "Moonflesh",
      "Volatile Motes",
      "Curse Of Seeing",
      "Fomorian Disruptor",
    ]) {
      expect(data.collectibles.has(name), name).toBe(false);
    }
    for (const name of [
      "Fornax Alliance Joker Card",
      "Voidplume Down",
      "Synthula",
      "Animo Nav Beacon",
      "Blood Rush",
    ]) {
      expect(data.collectibles.has(name), name).toBe(true);
    }
  });

  it("leaves out what is withdrawn, a quest's own object and an event's gear (BR-84)", () => {
    for (const name of [
      "Bracoid",
      "Humble Void Offering",
      "Test Forma",
      "Jahu Gargoyle",
      "Limbo Systems Theorem",
      "Oplink",
      "Stalker Specter",
    ]) {
      expect(data.collectibles.has(name), name).toBe(false);
    }
    for (const name of [
      "Mandachord",
      "Amalgam Serration",
      "Dreadful Killshot",
      "Nightfall Apothic",
    ]) {
      expect(data.collectibles.has(name), name).toBe(true);
    }
  });

  it("answers what no table carries from sources.yaml", () => {
    for (const name of [
      "Javlok Capacitor",
      "Void Relic Segment",
      "Riven Splicer",
      "Codex Scanner",
    ]) {
      expect(data.collectibles.has(name), name).toBe(true);
    }
  });

  it("keeps a mod named like a skin, and a mod that shares a Focus node's name", () => {
    expect(data.collectibles.get("Diamond Skin")?.kind).toBe("Warframe Mod");
    expect(data.collectibles.get("Lightning Dash")?.kind).toBe("Warframe Mod");
    expect(data.collectibles.has("Stone Skin")).toBe(false);
  });

  it("leaves out the cosmetics, whoever sells them (BR-84)", () => {
    for (const name of [
      "Abrasys Syandana",
      "Adis Floof Bloom",
      "Accord Sigil",
      "1999 Drippy Glyph",
      "Albrecht's Archive Scene",
      "Arbiters Combat Emote",
      "Ambulas Arena Simulacrum",
      "Fortuna Login Music",
      "Happy Zephyr",
      "Eros Arrow Skin",
    ]) {
      expect(data.collectibles.has(name), name).toBe(false);
    }
  });

  it("keeps what is collected or helps to play beside them", () => {
    for (const name of [
      "Rizoma Ephemera",
      "Arcane Aura Helmet",
      "Braton Incarnon Genesis",
      "Amber Archon Shard",
      "Helminth Segment",
      "Mantis",
      "Apoc Mk I",
      "Squad Health Restore (Large)",
    ]) {
      expect(data.collectibles.has(name), name).toBe(true);
    }
  });

  it("reads a part's relics from the relics' rewards when the part carries no drops", () => {
    const item = data.arsenal.find((one) => one.name === "Odonata Prime");
    if (!item) throw new Error("Odonata Prime is not catalogued");
    const plan = stepPlan(data, dossier(item, data.arsenal), { now, masteryRank: 10 });
    const blueprint = plan.sections.find((one) => one.id === "part:Blueprint");
    expect(blueprint?.groups.flatMap((group) => group.rows).length).toBeGreaterThan(0);
    expect(rowsOf(plan).some((row) => row.id === "part:Blueprint:none")).toBe(false);
  });
});
