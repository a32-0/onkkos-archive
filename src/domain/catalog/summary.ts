import type { Part, Phrase, StepPlan } from "@/domain/catalog/checks";

type Section = StepPlan["sections"][number];
type Row = Section["groups"][number]["rows"][number];

export interface BriefLine {
  id: string;
  title: Phrase;
  route: Phrase | null;
  reading: Part[];
  where: Part[];
  detail: Part[];
  imageUrl: string | null;
  place: string | null;
  thing: string | null;
  optional: boolean;
  more: number;
  own?: Phrase;
  gives?: Phrase[];
}

export interface BriefBlock {
  id: "blueprints" | "components" | "how";
  title: Phrase;
  lines: BriefLine[];
}

const HOW = "how";
const BLUEPRINTS = "blueprints";
const PART = "part:";
const WEAPON = "weapon:";

const NO_PARTS: Part[] = [];

function sourceOf(title: Phrase | null): Part[] {
  switch (title?.say) {
    case "playTitle":
    case "cachesTitle":
      return [title.node];
    case "playBountiesTitle":
      return [title.place];
    case "defeatTitle":
      return [title.source];
    case "openTitle":
      return [title.thing];
    case "openRelicTitle":
      return [title.relic];
    case "dojoTitle":
      return [title.room];
    case "enigmaTitle":
      return [title];
    default:
      return NO_PARTS;
  }
}

export function placed(
  reading: Part[],
  where: Part[],
  ...titles: (Phrase | null)[]
): { reading: Part[]; where: Part[] } {
  if (where.length > 0 || reading.length === 0) return { reading, where };
  const source = titles.map(sourceOf).find((parts) => parts.length > 0);
  return { reading, where: source ?? where };
}

export function sharedSource(plan: StepPlan): Phrase | null {
  return plan.sections.find((section) => section.id === HOW)?.groups[0]?.rows[0]?.title ?? null;
}

function rowsOf(section: Section): Row[] {
  return section.groups.flatMap((group) => group.rows);
}

function line(row: Row): BriefLine {
  return {
    id: row.id,
    title: row.title,
    route: null,
    reading: row.brief,
    where: row.where,
    detail: row.detail,
    imageUrl: row.imageUrl,
    place: row.place,
    thing: row.thing,
    optional: row.optional,
    more: 0,
    ...(row.route && { own: row.route }),
  };
}

export function briefOf(plan: StepPlan): BriefBlock[] {
  const blueprints: BriefLine[] = [];
  const components: BriefBlock[] = [];
  let how: BriefBlock | null = null;
  const shared = sharedSource(plan);

  for (const section of plan.sections) {
    const rows = rowsOf(section);
    if (section.id === HOW) {
      how = { id: "how", title: section.title, lines: rows.map(line) };
    } else if (section.id === BLUEPRINTS) {
      blueprints.push(
        ...rows.map((row) => ({
          ...line(row),
          ...placed(row.brief, row.where, row.title, shared),
        })),
      );
    } else if (section.id.startsWith(PART)) {
      const [first] = rows;
      if (!first) continue;
      blueprints.push({
        id: section.id,
        title: section.title,
        route: first.title,
        ...placed(first.brief, first.where, first.title, shared),
        detail: first.detail,
        imageUrl: section.imageUrl,
        place: null,
        thing: null,
        optional: false,
        more: rows.length - 1,
      });
    } else if (section.checkable) {
      const lines = rows.filter((row) => !row.id.startsWith(WEAPON)).map(line);
      if (lines.length > 0) components.push({ id: "components", title: section.title, lines });
    }
  }

  const first: BriefBlock[] =
    blueprints.length > 0
      ? [{ id: "blueprints", title: { say: "sectionBlueprints" } as Phrase, lines: blueprints }]
      : how === null
        ? []
        : [how];
  return [...first, ...components];
}

function told(reading: readonly Part[]): Part[] {
  return reading.filter((part) => typeof part === "string");
}

function priced(reading: readonly Part[]): Part[] {
  return reading.flatMap((part) => {
    if (typeof part === "string") return [];
    if (part.say !== "vendorBrief") return [part];
    const { cost, currency, rank } = part;
    return [{ say: "priceBrief", cost, currency, rank }];
  });
}

function sourceTitle(part: BriefLine, shared: Phrase | null): Phrase | null {
  if (part.route !== null) return part.route;
  if (shared?.say === "playBountiesTitle") return shared;
  return part.own ?? shared;
}

function sameParts(a: readonly Part[], b: readonly Part[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function overviewOf(plan: StepPlan): BriefBlock[] {
  const blocks = briefOf(plan);
  const [blueprints, ...rest] = blocks;
  if (blueprints?.id !== "blueprints") return blocks;
  const shared = sharedSource(plan);
  const sources = new Map<string, BriefLine>();
  const lines = blueprints.lines.map((part) => {
    const title = sourceTitle(part, shared);
    if (title === null) return part;
    const named = part.where.length > 0 ? part.where : told(part.reading);
    const where = sameParts(named, sourceOf(title)) ? NO_PARTS : named;
    const key = JSON.stringify([title, where]);
    const source = sources.get(key);
    if (source) source.gives?.push(part.title);
    else {
      sources.set(key, {
        ...part,
        id: `source:${sources.size}`,
        title,
        route: null,
        reading: NO_PARTS,
        where,
        detail: NO_PARTS,
        imageUrl: null,
        more: 0,
        gives: [part.title],
      });
    }
    return { ...part, reading: priced(part.reading), where: NO_PARTS, detail: NO_PARTS };
  });
  if (sources.size === 0) return blocks;
  return [
    { id: "how", title: { say: "sectionHowToGet" }, lines: [...sources.values()] },
    { ...blueprints, lines },
    ...rest,
  ];
}
