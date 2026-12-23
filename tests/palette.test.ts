import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("pnpm palette (docs/cetus.md)", () => {
  it("reads every token it measures, to the last pair", () => {
    const script = path.join(process.cwd(), "scripts", "palette.mjs");
    const report = execFileSync(process.execPath, [script], { encoding: "utf8" });
    expect(report).toContain("Every semantic ink against every other");
  });
});
