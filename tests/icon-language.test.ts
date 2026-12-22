import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { GLYPHS } from "@/ui/Icon/glyphs";
import { ICONS } from "@/ui/Icon/language";

const used = Object.values(ICONS).flatMap((group) => Object.values(group) as string[]);
const glyphs = Object.keys(GLYPHS);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx?$/.test(name) && !/\.stories\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("the icon language", () => {
  it("gives each icon one meaning", () => {
    const twice = used.filter((name, at) => used.indexOf(name) !== at);
    expect(twice).toEqual([]);
  });

  it("draws every icon it names, and names every icon it draws", () => {
    expect(used.filter((name) => !glyphs.includes(name))).toEqual([]);
    expect(glyphs.filter((name) => !used.includes(name))).toEqual([]);
  });

  it("is the only place that picks an icon by its name", () => {
    const slot = new RegExp(`(?:icon|name|symbol)\\s*[=:]\\s*\\{?\\s*"(${glyphs.join("|")})"`);
    const loose = files("src")
      .filter((path) => !path.endsWith(join("Icon", "glyphs.ts")))
      .filter((path) => !path.endsWith(join("Icon", "language.ts")))
      .filter((path) => slot.test(readFileSync(path, "utf8")));
    expect(loose).toEqual([]);
  });
});
