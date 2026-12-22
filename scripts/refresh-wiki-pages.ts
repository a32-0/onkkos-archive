import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { everyPlan, linkedTitles } from "@/domain/catalog/every-plan";
import { allPlaces } from "@/domain/catalog/places";
import { catalogData } from "@/infra/catalog/data";
import { loadGraph } from "@/infra/graph/load";

const say = (line: string) => process.stdout.write(`${line}\n`);

const API = "https://wiki.warframe.com/api.php";
const OUT = path.join(process.cwd(), "data", "vendor", "wiki-pages.json");
const BATCH = 50;
const PAUSE_MS = 500;
const LANES = 3;
const SMALL_WORDS = /^(Of|The|And|In|On|To|A|An|For|At|By|From|With)$/;
const NUMERAL = /\b(Ii|Iii|Iv|Vi|Vii|Viii|Ix)\b/g;

const DISAMBIGUATION = "Template:Disambig";
const KINDS = { enemies: "Category:Enemies", nodes: "Category:Mission Nodes" } as const;

interface QueryPage {
  title: string;
  missing?: boolean;
  invalid?: boolean;
  categories?: { title: string }[];
  templates?: { title: string }[];
}

interface QueryResponse {
  continue?: Record<string, string>;
  query?: {
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string; tofragment?: string }[];
    pages?: QueryPage[];
  };
}

interface Found {
  page: string;
  section: string | null;
  marks: ReadonlySet<string>;
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cased(title: string): string {
  return title
    .split(" ")
    .map((word, index) => (index > 0 && SMALL_WORDS.test(word) ? word.toLowerCase() : word))
    .join(" ")
    .replace(NUMERAL, (numeral) => numeral.toUpperCase());
}

function variants(title: string): string[] {
  const out = new Set<string>();
  const base = title.replace(/\s*\([^)]*\)$/, "");
  for (const one of [base, base.replace(/ Rewards$/, ""), base.replace(/ Relic$/, "")]) {
    out.add(one);
    out.add(cased(one));
  }
  out.add(cased(title));
  out.add(title.replace(/\bMoa\b/g, "MOA"));
  out.delete(title);
  return [...out];
}

async function existing(titles: readonly string[]): Promise<Map<string, Found>> {
  const batches: string[][] = [];
  for (let at = 0; at < titles.length; at += BATCH) batches.push(titles.slice(at, at + BATCH));
  const found = new Map<string, Found>();
  const lane = async () => {
    for (let batch = batches.shift(); batch; batch = batches.shift()) {
      for (const [title, hit] of await answered(batch)) found.set(title, hit);
    }
  };
  await Promise.all(Array.from({ length: LANES }, lane));
  return found;
}

async function answered(batch: readonly string[]): Promise<Map<string, Found>> {
  const found = new Map<string, Found>();
  const normalized = new Map<string, string>();
  const redirects = new Map<string, { to: string; tofragment?: string }>();
  const pages = new Map<string, { there: boolean; marks: Set<string> }>();
  let more: Record<string, string> | undefined = {};
  while (more) {
    const params = new URLSearchParams({
      action: "query",
      titles: batch.join("|"),
      redirects: "1",
      prop: "categories|templates",
      clcategories: Object.values(KINDS).join("|"),
      cllimit: "max",
      tltemplates: DISAMBIGUATION,
      tllimit: "max",
      format: "json",
      formatversion: "2",
      ...more,
    });
    const response = await fetch(`${API}?${params.toString()}`);
    if (!response.ok) throw new Error(`The wiki answered ${response.status}.`);
    const json = (await response.json()) as QueryResponse;
    const query = json.query ?? {};
    for (const one of query.normalized ?? []) normalized.set(one.from, one.to);
    for (const one of query.redirects ?? []) redirects.set(one.from, one);
    for (const page of query.pages ?? []) {
      const known = pages.get(page.title) ?? { there: false, marks: new Set<string>() };
      known.there = !page.missing && !page.invalid;
      for (const mark of [...(page.categories ?? []), ...(page.templates ?? [])]) {
        known.marks.add(mark.title);
      }
      pages.set(page.title, known);
    }
    more = json.continue;
    await pause(PAUSE_MS);
  }
  for (const title of batch) {
    const named = normalized.get(title) ?? title;
    const redirect = redirects.get(named);
    const target = redirect?.to ?? named;
    const page = pages.get(target);
    if (page?.there) {
      found.set(title, {
        page: target,
        section: redirect?.tofragment ?? null,
        marks: page.marks,
      });
    }
  }
  return found;
}

function checkedBefore(): string[] {
  const { pages } = JSON.parse(readFileSync(OUT, "utf8")) as { pages: Record<string, unknown> };
  return Object.keys(pages);
}

async function main(): Promise<void> {
  const data = catalogData();
  const places = new Set(allPlaces(loadGraph()).map((place) => place.name));
  const plans = everyPlan(data, places, { now: Date.now() });
  const asked = [...new Set([...linkedTitles(data, plans), ...checkedBefore()])].sort();
  const bases = [...new Set(asked.map((title) => title.split("#")[0] ?? title))];
  say(`Checking ${bases.length} wiki pages.`);

  const found = await existing(bases);
  const missing = bases.filter((title) => !found.has(title));
  const tries = new Map(missing.map((title) => [title, variants(title)]));
  const second = await existing([...new Set([...tries.values()].flat())]);
  for (const [title, options] of tries) {
    const hit = options.map((option) => second.get(option)).find(Boolean);
    if (hit) found.set(title, hit);
  }

  const pages: Record<string, string | null> = {};
  const sections: Record<string, string> = {};
  for (const title of asked) {
    const [base = title, section] = title.split("#");
    const hit = found.get(base);
    pages[title] = !hit ? null : section === undefined ? hit.page : `${hit.page}#${section}`;
    if (hit?.section && section === undefined) sections[title] = hit.section.replace(/_/g, " ");
  }
  const marked = (mark: string) =>
    [
      ...new Set([...found.values()].filter((one) => one.marks.has(mark)).map((one) => one.page)),
    ].sort();
  const kinds = {
    disambiguations: marked(DISAMBIGUATION),
    enemies: marked(KINDS.enemies),
    nodes: marked(KINDS.nodes),
  };
  writeFileSync(OUT, `${JSON.stringify({ pages, sections, kinds }, null, 2)}\n`);
  const unknown = asked.filter((title) => pages[title] === null).length;
  say(`Wrote ${asked.length} pages; ${unknown} have no page on the wiki and link elsewhere.`);
}

await main();
