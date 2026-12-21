import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { cleanIntro, notesOf, type NotedEntry } from "@/domain/catalog/notes";
import { catalogData } from "@/infra/catalog/data";
import { readItems } from "@/infra/catalog/items";

const say = (line: string) => process.stdout.write(`${line}\n`);

const API = "https://wiki.warframe.com/api.php";
const OUT = path.join(process.cwd(), "data", "vendor", "wiki-intros.json");
const PAGES = path.join(process.cwd(), "data", "vendor", "wiki-pages.json");
const BATCH = 20;
const PAUSE_MS = 500;
const UNDESCRIBED = new Set(["mods", "relics"]);

interface ExtractResponse {
  query?: {
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string }[];
    pages?: { title: string; extract?: string; missing?: boolean }[];
  };
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function wanted(): string[] {
  const data = catalogData();
  const own = notesOf(readItems<NotedEntry>(), {});
  const names = [
    ...data.arsenal.map((item) => item.name),
    ...[...data.collectibles.values()]
      .filter((one) => !UNDESCRIBED.has(one.group))
      .map((one) => one.name),
  ];
  return [...new Set(names)].filter((name) => !own.get(name)?.description);
}

function pageOf(pages: Record<string, string | null>, name: string): string | null {
  const page = name in pages ? pages[name] : name;
  return page ? (page.split("#")[0] ?? page) : null;
}

async function extracts(titles: readonly string[]): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  for (let at = 0; at < titles.length; at += BATCH) {
    const batch = titles.slice(at, at + BATCH);
    const params = new URLSearchParams({
      action: "query",
      prop: "extracts",
      exintro: "1",
      explaintext: "1",
      exlimit: String(BATCH),
      redirects: "1",
      titles: batch.join("|"),
      format: "json",
      formatversion: "2",
    });
    const response = await fetch(`${API}?${params.toString()}`);
    if (!response.ok) throw new Error(`The wiki answered ${response.status}.`);
    const query = ((await response.json()) as ExtractResponse).query ?? {};
    const normalized = new Map((query.normalized ?? []).map((one) => [one.from, one.to]));
    const redirects = new Map((query.redirects ?? []).map((one) => [one.from, one.to]));
    const pages = new Map((query.pages ?? []).map((page) => [page.title, page]));
    for (const title of batch) {
      const named = normalized.get(title) ?? title;
      const page = pages.get(redirects.get(named) ?? named);
      if (page?.extract && !page.missing) found.set(title, page.extract);
    }
    await pause(PAUSE_MS);
  }
  return found;
}

async function main(): Promise<void> {
  const { pages } = JSON.parse(readFileSync(PAGES, "utf8")) as {
    pages: Record<string, string | null>;
  };
  const names = wanted();
  const titles = new Map<string, string>();
  for (const name of names) {
    const page = pageOf(pages, name);
    if (page) titles.set(name, page);
  }
  say(`Reading the wiki's opening line for ${titles.size} items with no description of DE's.`);
  const found = await extracts([...new Set(titles.values())]);
  const intros: Record<string, string> = {};
  for (const [name, page] of [...titles].sort(([a], [b]) => a.localeCompare(b))) {
    const intro = cleanIntro(found.get(page));
    if (intro) intros[name] = intro;
  }
  writeFileSync(OUT, `${JSON.stringify({ intros }, null, 2)}\n`);
  say(`Wrote ${Object.keys(intros).length} opening lines.`);
}

await main();
