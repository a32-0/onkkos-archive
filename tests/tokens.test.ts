import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const root = process.cwd();
const TOKENS = "src/ui/tokens.css";
const TYPE = "src/ui/type.module.css";

function files(dir: string, suffix: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(path.join(root, dir))) {
    const rel = `${dir}/${entry}`;
    if (statSync(path.join(root, rel)).isDirectory()) out.push(...files(rel, suffix));
    else if (rel.endsWith(suffix)) out.push(rel);
  }
  return out;
}

const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");

const tokensCss = read(TOKENS);
const typeCss = read(TYPE);
const modules = files("src", ".module.css").filter((rel) => rel !== TYPE);

const declared = [...tokensCss.matchAll(/^\s*(--[a-z0-9-]+):\s*([^;]+);/gm)].map(
  ([, name, value]) => ({ name: name!, value: value! }),
);
const SHAPE = /^--(radius|space|border|blur|gutter|motion)/;
const primitives = declared
  .filter(({ name, value }) => !SHAPE.test(name) && !value.includes("var("))
  .map(({ name }) => name);
const typeClasses = [...typeCss.matchAll(/^\.([a-z0-9-]+)\s*\{/gm)].map(([, name]) => `.${name}`);

const refs = (text: string) =>
  [...text.matchAll(/var\((--[a-z0-9-]+)\)/g)].map(([, name]) => name!);

const RAW = [
  { what: "a colour", pattern: /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\(/i },
  {
    what: "a length",
    pattern: /(?<![\w-])\d*\.?\d+(?:px|rem|em|ch|ex|vw|vh|vmin|vmax|dvh|svh|lvh|pt|cm|mm|in)\b/,
  },
  { what: "a percentage", pattern: /(?<![\w-])(?!100%)\d*\.?\d+%/ },
  { what: "a duration", pattern: /(?<![\w-])\d*\.?\d+m?s\b/ },
  {
    what: "an easing",
    pattern: /\b(?:cubic-bezier|steps)\(|\b(?:ease|ease-in|ease-out|ease-in-out|linear)(?![\w-])/,
  },
  { what: "a font", pattern: /\bfont(?:-family|-size|-weight)?\s*:/ },
];

function declarations(css: string): string[] {
  return [...css.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)]
    .filter(([, property]) => !property!.startsWith("--") && property !== "composes")
    .map(([whole]) => whole.replace(/var\([^)]*\)/g, "var()"));
}

describe("no raw value outside the token layer", () => {
  it("keeps colours, lengths, radii, durations, easings and fonts out of every module", () => {
    const found = modules.flatMap((rel) =>
      declarations(read(rel)).flatMap((line) =>
        RAW.filter(({ pattern }) => pattern.test(line)).map(
          ({ what }) => `${rel}: ${what} in "${line}"`,
        ),
      ),
    );
    expect(found).toEqual([]);
  });

  it("lets a module reach a primitive only through its role", () => {
    const found = modules.flatMap((rel) =>
      refs(read(rel))
        .filter((name) => primitives.includes(name))
        .map((name) => `${rel}: ${name}`),
    );
    expect(found).toEqual([]);
  });
});

describe("a keyframe the browser can blend", () => {
  it("never declares a custom property inside, which would jump halfway", () => {
    const found = modules.flatMap((rel) =>
      [...read(rel).matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)/g)]
        .filter(([, , frames]) => /--[a-z0-9-]+\s*:/.test(frames!))
        .map(([, name]) => `${rel}: ${name}`),
    );
    expect(found).toEqual([]);
  });
});

describe("a composed type style reaches the page", () => {
  const composes = (body: string) =>
    [...body.matchAll(/composes:\s*([a-z0-9\s-]+?)\s*(?:from\s+["']([^"']+)["'])?\s*;/g)].map(
      ([, names, from]) => ({ names: names!.trim().split(/\s+/), from }),
    );

  it("names every class from another file itself, since Next does not follow a chain", () => {
    const found = modules.flatMap((rel) => {
      const rules = new Map(
        [...read(rel).matchAll(/^\.([a-z0-9-]+)\s*\{([^}]*)\}/gm)].map(([, name, body]) => [
          name!,
          composes(body!),
        ]),
      );
      return [...rules].flatMap(([name, own]) => {
        const direct = new Set(own.filter((c) => c.from).flatMap((c) => c.names));
        return own
          .filter((c) => !c.from)
          .flatMap((c) => c.names)
          .flatMap((local) => rules.get(local) ?? [])
          .filter((c) => c.from)
          .flatMap((c) => c.names)
          .filter((outside) => !direct.has(outside))
          .map((outside) => `${rel}: .${name} reaches .${outside} only through a chain`);
      });
    });
    expect(found).toEqual([]);
  });
});

describe("no token that nothing applies", () => {
  const moduleText = modules.map(read).join("\n");
  const composed = new Set(
    [
      ...moduleText.matchAll(
        /composes:\s*([a-z0-9\s-]+?)\s+from\s+["'][^"']*type\.module\.css["']/g,
      ),
    ].flatMap(([, names]) =>
      names!
        .trim()
        .split(/\s+/)
        .map((name) => `.${name}`),
    ),
  );

  const applied = new Set(refs(moduleText));
  let grew = true;
  while (grew) {
    grew = false;
    for (const { name, value } of declared) {
      if (!applied.has(name)) continue;
      for (const ref of refs(value)) {
        if (!applied.has(ref)) {
          applied.add(ref);
          grew = true;
        }
      }
    }
  }

  const everything = [...declared.map(({ name }) => name), ...typeClasses];
  const isApplied = (token: string) =>
    token.startsWith(".") ? composed.has(token) : applied.has(token);

  it("applies every token", () => {
    expect(everything.filter((token) => !isApplied(token))).toEqual([]);
  });
});
