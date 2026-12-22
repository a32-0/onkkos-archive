import { describe, expect, it } from "vitest";

import { foldedRows, memoriesFrom, MOST_ITEMS, remembering } from "@/screens/item/memory";

const known = new Set(["a", "b"]);

describe("what an item remembers (BR-101)", () => {
  it("keeps the view and the folded rows of each item apart", () => {
    let kept = remembering(null, "item:Koumei", { view: "steps", rows: { a: false } });
    kept = remembering(kept, "item:Dante", { rows: { b: false } });
    expect(memoriesFrom(kept).get("item:Koumei")).toEqual({ view: "steps", rows: { a: false } });
    expect(memoriesFrom(kept).get("item:Dante")).toEqual({ rows: { b: false } });
  });

  it("keeps a row only while it differs from how it opens by itself", () => {
    const folded = foldedRows({}, { id: "a", open: false, opensByItself: true }, known);
    expect(folded).toEqual({ a: false });
    expect(foldedRows(folded, { id: "a", open: true, opensByItself: true }, known)).toEqual({});
    expect(foldedRows({}, { id: "a", open: true, opensByItself: false }, known)).toEqual({
      a: true,
    });
  });

  it("drops a row the data no longer has, and an item with nothing to keep", () => {
    expect(
      foldedRows({ gone: false }, { id: "b", open: false, opensByItself: true }, known),
    ).toEqual({ b: false });
    const kept = remembering(null, "item:Koumei", { rows: { a: false } });
    expect(memoriesFrom(remembering(kept, "item:Koumei", { rows: {} })).size).toBe(0);
  });

  it("never grows past its limit, the oldest leaving first", () => {
    let kept: string | null = null;
    for (let n = 0; n <= MOST_ITEMS; n++) kept = remembering(kept, `item:${n}`, { view: "steps" });
    const items = [...memoriesFrom(kept).keys()];
    expect(items).toHaveLength(MOST_ITEMS);
    expect(items).not.toContain("item:0");
  });

  it("ignores what it cannot read", () => {
    for (const text of [null, "", "{", "{}", "[1]", '[["a"]]', '[["a",{"view":"x","rows":[1]}]]'])
      expect([...memoriesFrom(text).values()].every((one) => Object.keys(one).length === 0)).toBe(
        true,
      );
  });
});
