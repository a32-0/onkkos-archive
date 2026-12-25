import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

import { normalizeRules, type GameRules } from "@/domain/catalog/rules";
import { WIKI_FILES } from "@/domain/catalog/wiki";

let cached: GameRules | undefined;

export function gameRules(): GameRules {
  cached ??= normalizeRules(
    JSON.parse(readFileSync(path.join(process.cwd(), "data", "vendor", WIKI_FILES.rules), "utf8")),
  );
  return cached;
}
