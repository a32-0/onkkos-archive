import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { INVENTORY, withInventory } from "../scripts/catalog-inventory";

describe("the inventory in docs/catalog.md", () => {
  it("says what the catalog holds today: run pnpm data:catalog", async () => {
    const page = readFileSync(INVENTORY, "utf8");
    expect(await withInventory(page)).toBe(page);
  });
});
