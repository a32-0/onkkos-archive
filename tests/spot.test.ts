import { describe, expect, it } from "vitest";

import { scrollFrom, scrollValue } from "@/screens/shell/spot";

const KOUMEI = "/item?name=Koumei&from=navigation&view=steps";

describe("where the player was on the page (BR-100)", () => {
  it("comes back on the same page and view only", () => {
    const kept = scrollValue(KOUMEI, 812.4);
    expect(scrollFrom(kept, KOUMEI)).toBe(812);
    expect(scrollFrom(kept, "/item?name=Koumei&from=navigation")).toBeNull();
  });

  it("ignores a value it cannot read", () => {
    for (const value of [null, "", "abc", "-4/x", `x/${encodeURIComponent(KOUMEI)}`])
      expect(scrollFrom(value, KOUMEI)).toBeNull();
  });
});
