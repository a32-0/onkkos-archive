export interface ItemNote {
  type: string | null;
  description: string | null;
}

export interface NotedEntry {
  name?: string;
  type?: string;
  description?: string;
}

const TAG = /<[^>]*>/g;
const LOCATION = /^location:/i;
const SPACES = /[ \t]+/g;
const SHORTEST = 4;
const SENTENCES = 2;
const SENTENCE_END = /(?<=[.!?])\s+(?=[A-Z])/;

function cleanDescription(text: string | null | undefined): string | null {
  if (!text) return null;
  const kept = text
    .replace(TAG, "")
    .split(/\n\s*\n/)
    .map((paragraph) =>
      paragraph
        .replace(/\s*\n\s*/g, " ")
        .replace(SPACES, " ")
        .trim(),
    )
    .filter((paragraph) => paragraph.length > 0 && !LOCATION.test(paragraph));
  const joined = kept.join(" ").trim();
  return joined.length >= SHORTEST ? joined : null;
}

export function cleanIntro(text: string | null | undefined): string | null {
  if (!text) return null;
  const [first = ""] = text.split(/\n/).filter((line) => line.trim().length > 0);
  const tidy = first
    .replace(SPACES, " ")
    .replace(/ ([,.;:])/g, "$1")
    .trim()
    .split(SENTENCE_END)
    .slice(0, SENTENCES)
    .join(" ");
  return tidy.length >= SHORTEST ? tidy : null;
}

export function notesOf(
  entries: readonly NotedEntry[],
  intros: Readonly<Record<string, string>>,
): Map<string, ItemNote> {
  const notes = new Map<string, ItemNote>();
  for (const entry of entries) {
    if (!entry.name) continue;
    const known = notes.get(entry.name);
    const description = cleanDescription(entry.description);
    if (!known) notes.set(entry.name, { type: entry.type ?? null, description });
    else if (!known.description && description) known.description = description;
  }
  for (const [name, intro] of Object.entries(intros)) {
    const description = cleanIntro(intro);
    const known = notes.get(name);
    if (!known) notes.set(name, { type: null, description });
    else if (!known.description) known.description = description;
  }
  return notes;
}
