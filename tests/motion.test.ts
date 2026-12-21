import { describe, expect, it } from "vitest";

import { countAt } from "@/ui/motion";

describe("a figure that counts (BR-94)", () => {
  it("counts only the number it opens with, and ends on the figure itself", () => {
    expect(countAt("13/19", 0)).toBe("0/19");
    expect(countAt("92% to Rank 28", 0.5)).toBe("81% to Rank 28");
    expect(countAt("13/19", 1)).toBe("13/19");
    expect(countAt("13/19", 4)).toBe("13/19");
  });

  it("leaves a figure with no number first as it is", () => {
    expect(countAt("Highest rank", 0)).toBe("Highest rank");
  });
});
