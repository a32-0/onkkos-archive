import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { everyPlan, linkedTitles } from "@/domain/catalog/every-plan";
import { allPlaces } from "@/domain/catalog/places";
import { linkedPage, linkPage, pageOf } from "@/domain/catalog/wiki";
import { wikiUrl } from "@/domain/wiki-links";
import { itemNote } from "@/infra/catalog/notes";

import { testData, testGraph } from "./helpers";

const data = testData();
const places = new Set(allPlaces(testGraph()).map((place) => place.name));
const plans = everyPlan(data, places, { now: Date.UTC(2026, 9, 3), masteryRank: 10 });
const REFRESH = "run pnpm data:wiki-pages";

const { kinds } = JSON.parse(
  readFileSync(path.join(process.cwd(), "data", "vendor", "wiki-pages.json"), "utf8"),
) as { kinds: Record<"disambiguations" | "enemies" | "nodes", string[]> };
const disambiguations = new Set(kinds.disambiguations);
const enemies = new Set(kinds.enemies);
const nodes = new Set(kinds.nodes);

const FOUGHT_BUT_NOT_FILED_AS_ENEMIES = new Set([
  "Chroma",
  "Condroc",
  "Erra (Character)",
  "Hunhow",
  "Itzam",
  "Kavat",
  "Kuaka",
  "Kubrow",
  "Mergoo",
  "Necramech",
]);

const base = (page: string) => page.split("#")[0] ?? page;

const owners = plans.map(({ owner, page: title, plan }) => {
  const hero = itemNote(owner).description === null ? null : linkedPage(data.wiki, title, null);
  const own = linkedPage(data.wiki, title, null);
  const rows = plan.sections
    .flatMap((section) => section.groups.flatMap((group) => group.rows))
    .filter((row) => row.thing === null)
    .map((row) => ({
      row,
      page:
        row.wikiTitle === null ? null : linkedPage(data.wiki, row.wikiTitle, title, hero !== null),
    }));
  return { owner, hero, own, rows };
});
const links = owners.flatMap(({ owner, hero, own, rows }) =>
  rows.flatMap(({ row, page }) => (page === null ? [] : [{ owner, hero, own, row, page }])),
);
const named = (found: readonly { owner: string; page: string }[]) => [
  ...new Set(found.map(({ owner, page }) => `${owner}: ${page}`)),
];

describe("every Wiki link opens a page the wiki has", () => {
  it("has checked every page a step links to or quotes", () => {
    const unchecked = linkedTitles(data, plans).filter((title) => !data.wiki.pages.has(title));
    expect(unchecked, REFRESH).toEqual([]);
  });

  it("links each row to its own page, or to the page of what it is for", () => {
    const verified = new Set(
      [...data.wiki.pages.values()].filter((page) => page !== null).map(base),
    );
    expect(named(links.filter(({ page }) => !verified.has(base(page)))), REFRESH).toEqual([]);
  });
});

describe("every Wiki link helps with what its step asks (BR-98)", () => {
  it("never opens a page that only lists meanings of a name", () => {
    const heroes = owners.flatMap(({ owner, hero }) => (hero ? [{ owner, page: hero }] : []));
    expect(
      named([...links, ...heroes].filter(({ page }) => disambiguations.has(base(page)))),
    ).toEqual([]);
  });

  it("never repeats the link the hero already carries", () => {
    expect(named(links.filter(({ hero, page }) => page === hero))).toEqual([]);
  });

  it("opens how a mission is played, never its node", () => {
    const played = new Set(["playTitle", "cachesTitle"]);
    const types = new Set(data.wiki.nodes.map((node) => node.type));
    const opened = links.filter(
      ({ row, page }) => played.has(row.title.say) && nodes.has(page) && !types.has(page),
    );
    expect(named(opened)).toEqual([]);
  });

  it("opens an enemy when the step is to defeat one", () => {
    const wrong = links.filter(
      ({ row, own, page }) =>
        row.title.say === "defeatTitle" &&
        page !== own &&
        !enemies.has(base(page)) &&
        !FOUGHT_BUT_NOT_FILED_AS_ENEMIES.has(base(page)),
    );
    expect([...new Set(wrong.map(({ page }) => page))].sort()).toEqual([]);
  });

  it("keeps the section a name redirects to", () => {
    const lost = links.filter(({ row, page }) => {
      const section = data.wiki.sections.get(linkPage(data.wiki, row.wikiTitle ?? ""));
      return section !== undefined && !page.includes("#");
    });
    expect(named(lost)).toEqual([]);
    expect(wikiUrl(linkedPage(data.wiki, "Arbitration Honors", null) ?? "")).toBe(
      "https://wiki.warframe.com/w/Arbiters_of_Hexis#Arbitration_Honors",
    );
  });

  it("leaves a link beside every passage it quotes", () => {
    const unsourced = owners.flatMap(({ owner, hero, rows }) =>
      rows.flatMap(({ row, page }) => {
        const quoted = row.prose === null ? null : pageOf(data.wiki, row.prose.title);
        if (!quoted || page !== null) return [];
        return hero !== null && base(hero) === base(quoted) ? [] : [{ owner, page: quoted }];
      }),
    );
    expect(named(unsourced)).toEqual([]);
  });

  it("opens Shrine Defense for Koumei, whose hero has her own page", () => {
    const koumei = owners.find(({ owner }) => owner === "Koumei");
    const play = koumei?.rows.find(({ row }) => row.title.say === "playTitle");
    expect(play?.page).toBe("Shrine Defense");
    expect(koumei?.hero).toBe("Koumei");
  });
});
