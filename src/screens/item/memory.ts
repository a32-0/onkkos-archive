import { useMemo, useSyncExternalStore } from "react";

import type { ItemView } from "@/routes";

const MEMORY_KEY = "wf_items";
export const MOST_ITEMS = 100;

export interface ItemMemory {
  view?: ItemView;
  rows?: Record<string, boolean>;
}

type Memories = Map<string, ItemMemory>;

const NOTHING: ItemMemory = {};
const listeners = new Set<() => void>();
let held: string | null | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function memoryFrom(value: unknown): ItemMemory {
  if (!isRecord(value)) return NOTHING;
  const { view, rows } = value;
  const folds = isRecord(rows)
    ? Object.entries(rows).filter((row): row is [string, boolean] => typeof row[1] === "boolean")
    : [];
  return {
    ...((view === "summary" || view === "steps") && { view }),
    ...(folds.length > 0 && { rows: Object.fromEntries(folds) }),
  };
}

export function memoriesFrom(text: string | null): Memories {
  try {
    const kept: unknown = JSON.parse(text ?? "[]");
    if (!Array.isArray(kept)) return new Map();
    return new Map(
      kept.flatMap((one: unknown) =>
        Array.isArray(one) && typeof one[0] === "string" ? [[one[0], memoryFrom(one[1])]] : [],
      ),
    );
  } catch {
    return new Map();
  }
}

export function remembering(text: string | null, item: string, next: ItemMemory): string {
  const memories = memoriesFrom(text);
  memories.delete(item);
  const slim = memoryFrom(next);
  if (Object.keys(slim).length > 0) memories.set(item, slim);
  return JSON.stringify([...memories].slice(-MOST_ITEMS));
}

export function foldedRows(
  rows: Readonly<Record<string, boolean>>,
  row: { id: string; open: boolean; opensByItself: boolean },
  known: ReadonlySet<string>,
): Record<string, boolean> {
  const kept = Object.entries(rows).filter(([id]) => id !== row.id && known.has(id));
  if (row.open !== row.opensByItself) kept.push([row.id, row.open]);
  return Object.fromEntries(kept);
}

function read(): string | null {
  if (held !== undefined) return held;
  try {
    held = window.localStorage.getItem(MEMORY_KEY);
  } catch {
    held = null;
  }
  return held;
}

function hold(text: string | null): void {
  held = text;
  try {
    if (text === null) window.localStorage.removeItem(MEMORY_KEY);
    else window.localStorage.setItem(MEMORY_KEY, text);
  } catch {}
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function forgetItems(): void {
  hold(null);
}

export function useItemMemory(item: string): [ItemMemory, (change: ItemMemory) => void] {
  const text = useSyncExternalStore(subscribe, read, () => null);
  const memory = useMemo(() => memoriesFrom(text).get(item) ?? NOTHING, [text, item]);
  const change = (next: ItemMemory) => {
    const now = read();
    hold(remembering(now, item, { ...memoriesFrom(now).get(item), ...next }));
  };
  return [memory, change];
}
