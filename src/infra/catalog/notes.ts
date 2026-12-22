import "server-only";

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { notesOf, type ItemNote, type NotedEntry } from "@/domain/catalog/notes";

import { readItems } from "./items";

const INTROS = path.join(process.cwd(), "data", "vendor", "wiki-intros.json");

let cached: Map<string, ItemNote> | undefined;

function intros(): Record<string, string> {
  if (!existsSync(INTROS)) return {};
  return (JSON.parse(readFileSync(INTROS, "utf8")) as { intros: Record<string, string> }).intros;
}

export function itemNotes(): ReadonlyMap<string, ItemNote> {
  cached ??= notesOf(readItems<NotedEntry>(), intros());
  return cached;
}

export function itemNote(name: string): ItemNote {
  return itemNotes().get(name) ?? { type: null, description: null };
}
