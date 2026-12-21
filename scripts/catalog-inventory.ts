import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { format, resolveConfig } from "prettier";

import { leftOutBy, type LeftOut, type RawEntry } from "@/domain/catalog/collectibles";
import { catalogData } from "@/infra/catalog/data";
import { masteryCatalog, readItems } from "@/infra/catalog/items";

type CatalogData = ReturnType<typeof catalogData>;

export const INVENTORY = path.join(process.cwd(), "docs", "catalog.md");

const GENERATED = "## Inventory";
const EXAMPLES = 3;
const REFINED = / (Intact|Exceptional|Flawless|Radiant)$/;
const FAMILY_KINDS = { honoria: "Honoria", ephemera: "Ephemera", incarnon: "Incarnon Genesis" };
const COLLECTED = new Set(["Honoria", "Ephemera"]);
const LABELS = ["Mastery", "Play", "Collection"] as const;
const ELSEWHERE = new Set(["Components", "Node", "Quests"]);
const NOT_AN_ITEM = new Set(["Exalted Weapon", "Mod Set Mod", "Nightwave Challenge"]);
const OWN_BODY = new Set(["Warframes", "Pets"]);
const REASONS = [
  "Cosmetic",
  "Told elsewhere",
  "Not an item",
  "Only for Standing",
  "Live event",
  "Withdrawn",
  "No source",
] as const;
const RULES: Record<LeftOut, (typeof REASONS)[number]> = {
  cosmetic: "Cosmetic",
  part: "Not an item",
  standing: "Only for Standing",
  event: "Live event",
  gone: "Withdrawn",
};

type Label = (typeof LABELS)[number];
type Reason = (typeof REASONS)[number];

interface Tally {
  head: string;
  group: string;
  kind: string;
  names: Set<string>;
}

const PART =
  / (Neuroptics|Chassis|Systems|Aspect|Barrel|Receiver|Stock|Blade|Handle|Hilt|Link|Grip|String|Limb|Gauntlet|Cerebrum|Carapace|Harness|Wings|Engine|Capsule|Core|Heatsink|Aegis|Glove|Brace|Rivet|Helmet|Cuirass|Greaves|Pauldrons|Guard|Head|Avionics|Engines|Fuselage)$/;
const COUNTED = /^\d+ ?x |( \(?x ?\d+\)?)$/i;
const MONEY = /\b(Endo|Credits|Cache|Booster)$|^Return: /;
const REFINEMENT = / \((Intact|Exceptional|Flawless|Radiant)\)$/;
const PATH_NAME = /^\/|^\[/;
const KNOWN_KINDS = new Set([
  "Booster",
  "Captura",
  "Color",
  "Cosmetic",
  "Credits",
  "Currency",
  "Decoration",
  "Glyph",
  "Pigment",
  "Scene",
  "Sigil",
  "Somachord",
  "Syandana",
]);

class Tallies {
  private readonly rows = new Map<string, Tally>();

  add(head: string, group: string, kind: string, name: string): void {
    const key = [head, group, kind].join("|");
    const row = this.rows.get(key) ?? { head, group, kind, names: new Set<string>() };
    row.names.add(name);
    this.rows.set(key, row);
  }

  of(head: string): Tally[] {
    return [...this.rows.values()]
      .filter((row) => row.head === head)
      .sort((a, b) => a.group.localeCompare(b.group) || a.kind.localeCompare(b.kind));
  }
}

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function cell(text: string): string {
  return text.replaceAll("|", "\\|");
}

function table(head: readonly string[], rows: readonly (readonly string[])[]): string {
  return [head, head.map(() => "---"), ...rows]
    .map((row) => `| ${row.map(cell).join(" | ")} |`)
    .join("\n");
}

function sorted(names: ReadonlySet<string>): string[] {
  return [...names].sort((a, b) => a.localeCompare(b));
}

function total(rows: readonly Tally[]): number {
  return rows.reduce((sum, row) => sum + row.names.size, 0);
}

function listed(data: CatalogData, entries: readonly RawEntry[]): Tallies {
  const mastery = masteryCatalog();
  const categories = new Map(entries.map((entry) => [entry.uniqueName, entry.category]));
  const out = new Tallies();
  for (const item of data.arsenal) out.add("Mastery", item.group, item.kind, item.name);
  for (const item of data.collectibles.values()) {
    const category = categories.get(item.uniqueName);
    const kind =
      item.family !== null
        ? FAMILY_KINDS[item.family]
        : category === "Railjack"
          ? "Railjack weapon"
          : category === "Skins"
            ? "Arcane helmet"
            : item.kind;
    const label: Label = COLLECTED.has(kind)
      ? "Collection"
      : mastery.has(item.uniqueName)
        ? "Mastery"
        : "Play";
    out.add(label, capital(item.group), kind, item.name);
  }
  return out;
}

function reasonOf(data: CatalogData, entry: RawEntry): Reason {
  const category = entry.category ?? "";
  const type = entry.type ?? "";
  const rule = leftOutBy(entry, data.wiki);
  if (rule !== null) return RULES[rule];
  if (ELSEWHERE.has(category)) return "Told elsewhere";
  if (NOT_AN_ITEM.has(type) || OWN_BODY.has(category)) return "Not an item";
  return "No source";
}

function leftOut(data: CatalogData, entries: readonly RawEntry[]): Tallies {
  const known = new Set([
    ...data.arsenal.map((item) => item.name),
    ...data.collectibles.keys(),
    ...[...data.collectibles.values()].map((item) => item.uniqueName),
  ]);
  const out = new Tallies();
  for (const entry of entries) {
    const name = entry.name
      ?.replace(/^<[^>]+>\s*/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!name || known.has(name) || known.has(entry.uniqueName ?? "")) continue;
    const relic = name.replace(REFINED, "").replace(/ Relic$/, "");
    if (entry.category === "Relics" && known.has(`${relic} Relic`)) continue;
    const category = entry.category ?? "";
    const shown = entry.category === "Relics" ? `${relic} Relic` : name;
    out.add(reasonOf(data, entry), category, entry.type ?? category, shown);
  }
  return out;
}

function bare(name: string): string {
  return name
    .replace(COUNTED, "")
    .replace(REFINEMENT, "")
    .replace(/ Blueprint$/i, "")
    .replace(COUNTED, "")
    .replace(/ (Relic|Intact)$/, "")
    .replaceAll("’", "'")
    .trim()
    .toLowerCase();
}

export function uncatalogued(
  data: CatalogData,
  entries: readonly RawEntry[],
): Map<string, string[]> {
  const known = new Set(
    [
      ...entries.map((entry) => entry.name ?? ""),
      ...data.arsenal.map((item) => item.name),
      ...data.collectibles.keys(),
    ].map(bare),
  );
  const named = [
    ...[...data.wiki.resources].map(([name, one]) => ({
      name:
        one.link.toLowerCase() === name
          ? one.link
          : name.replace(/(^| )[a-z]/g, (letter) => letter.toUpperCase()),
      kind: one.type ?? "",
      source: "Resources, the wiki",
    })),
    ...data.wiki.vendors.flatMap((vendor) =>
      vendor.offers.map((offer) => ({
        name: offer.item,
        kind: offer.type,
        source: "Vendors, the wiki",
      })),
    ),
    ...Object.values(data.rewards).flatMap((nodes) =>
      nodes.flatMap((node) =>
        node.rewards.map((reward) => ({ name: reward.item, kind: "", source: "DE's drop tables" })),
      ),
    ),
  ];
  const out = new Map<string, string[]>();
  for (const { name, kind, source } of named) {
    const base = bare(name);
    if (KNOWN_KINDS.has(kind) || MONEY.test(name) || PATH_NAME.test(name) || PART.test(name))
      continue;
    if (PART.test(name.replace(/ Blueprint$/, "")) || known.has(base)) continue;
    const list = out.get(source) ?? [];
    if (!list.includes(name)) list.push(name);
    out.set(source, list);
  }
  return new Map([...out].map(([source, names]) => [source, sorted(new Set(names))]));
}

function inventory(data: CatalogData, entries: readonly RawEntry[]): string {
  const kept = listed(data, entries);
  const out = leftOut(data, entries);
  const examples = (row: Tally) => sorted(row.names).slice(0, EXAMPLES).join(", ");
  const count = (n: number) => n.toLocaleString("en-US");
  const unsourced = out.of("No source");
  return [
    GENERATED,
    "Written by `pnpm data:catalog`. Don't edit anything below this heading by hand.",
    "### What the app lists",
    table(
      ["Label", "Names"],
      [
        ...LABELS.map((label) => [label, count(total(kept.of(label)))]),
        ["**All**", `**${count(LABELS.reduce((sum, label) => sum + total(kept.of(label)), 0))}**`],
      ],
    ),
    ...LABELS.flatMap((label) => [
      `#### ${label}`,
      table(
        ["Group", "Kind", "Names", "For example"],
        kept.of(label).map((row) => [row.group, row.kind, count(row.names.size), examples(row)]),
      ),
    ]),
    "### What the app leaves out",
    table(
      ["Reason", "Category", "Kind", "Names", "For example"],
      REASONS.flatMap((reason) =>
        out
          .of(reason)
          .map((row) => [reason, row.group, row.kind, count(row.names.size), examples(row)]),
      ),
    ),
    "### Every name without a source",
    unsourced
      .map(
        (row) => `- **${row.kind}** (${row.group}): ${sorted(row.names).map(escaped).join(", ")}`,
      )
      .join("\n"),
    "### Named by a source, not in the catalog",
    [...uncatalogued(data, entries)]
      .map(([source, names]) => `- **${source}**: ${names.map(escaped).join(", ")}`)
      .join("\n"),
  ].join("\n\n");
}

export function escaped(name: string): string {
  return name.replace(/[\\*_[\]<>]/g, "\\$&");
}

export async function withInventory(page: string): Promise<string> {
  const at = page.indexOf(`\n${GENERATED}\n`);
  if (at < 0) throw new Error(`docs/catalog.md has no "${GENERATED}" heading`);
  const text = `${page.slice(0, at)}\n${inventory(catalogData(), readItems<RawEntry>())}\n`;
  return format(text, { ...(await resolveConfig(INVENTORY)), parser: "markdown" });
}

if (import.meta.main) {
  writeFileSync(INVENTORY, await withInventory(readFileSync(INVENTORY, "utf8")));
  process.stdout.write("docs/catalog.md: inventory written\n");
}
