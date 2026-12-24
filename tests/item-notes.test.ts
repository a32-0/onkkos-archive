import { describe, expect, it } from "vitest";

import { cleanIntro, notesOf } from "@/domain/catalog/notes";
import { oddsOf, routeIcon, routeWords } from "@/screens/item/routes";

describe("what an item is (spec 09)", () => {
  it("keeps DE's words, without the location the Overview already gives", () => {
    const notes = notesOf(
      [
        {
          name: "Nano Spores",
          type: "Resource",
          description:
            "Fibrous technocyte tumour. Handle Infested tissue with caution.\n\nLocation: Saturn, Neptune",
        },
        {
          name: "Akaten",
          type: "Companion Weapon",
          description: "Hound melee attacks eviscerate with <DT_PUNCTURE_COLOR>Puncture.",
        },
      ],
      {},
    );
    expect(notes.get("Nano Spores")?.description).toBe(
      "Fibrous technocyte tumour. Handle Infested tissue with caution.",
    );
    expect(notes.get("Akaten")?.description).toBe("Hound melee attacks eviscerate with Puncture.");
  });

  it("falls back on the wiki's opening line, two sentences at most", () => {
    const notes = notesOf([{ name: "Adlet Core", type: "Pet Resource", description: "" }], {
      "Adlet Core": "One. Two  , three. Four.\nNext paragraph.",
    });
    expect(notes.get("Adlet Core")).toEqual({
      type: "Pet Resource",
      description: "One. Two, three.",
    });
    expect(cleanIntro("")).toBeNull();
  });
});

describe("a How to get row (BR-90)", () => {
  it("names the place first and what to play there under it", () => {
    expect(routeWords({ say: "anyMissionTitle", place: "Deimos" }, "")).toEqual({
      title: "Deimos",
      line: "Any mission",
    });
    expect(routeWords({ say: "playTitle", node: "Suisei" }, "Suisei (Mercury) · Spy")).toEqual({
      title: "Suisei (Mercury)",
      line: "Spy",
    });
    expect(
      routeWords(
        { say: "bountyTitle", tier: "Level 10–30", low: "10", high: "30" },
        "Fortuna · Bounty",
      ),
    ).toEqual({ title: "Fortuna", line: "Bounty, level 10–30" });
    const fornax = (tier: string, place: string) =>
      routeWords({ say: "bountyTitle", tier, low: null, high: null }, place);
    expect(fornax("Manifold 90-BF Bounty, Tier 1", "Manifold 90-BF · Bounty")).toEqual({
      title: "Manifold 90-BF",
      line: "Bounty, tier 1",
    });
    expect(fornax("Fornax Bounty (Steel Path)", "Fornax · Bounty")).toEqual({
      title: "Fornax",
      line: "Any Steel Path bounty",
    });
  });

  it("wears the icon of its kind of route, and a signpost for any other", () => {
    expect(routeIcon({ say: "foundryTitle" })).toBe("precision-manufacturing");
    expect(routeIcon({ say: "baroTitle" })).toBe("luggage");
    expect(routeIcon({ say: "questStartTitle", quest: "The New War" })).toBe("auto-stories");
    expect(routeIcon({ say: "noRouteTitle" })).toBe("signpost");
    expect(routeIcon({ say: "circuitModeTitle", mode: "normal" })).toBe("all-inclusive");
    expect(routeIcon({ say: "marketTitle2", blueprint: false })).toBe("shopping-cart");
    expect(routeIcon({ say: "dojoTitle", room: "Dagath's Hollow" })).toBe("castle");
    expect(routeIcon({ say: "dropTitle", source: "Exploiter Orb" })).toBe("sports-martial-arts");
    expect(routeIcon({ say: "returnTitle" })).toBe("storefront");
    expect(routeIcon({ say: "tradePlayerTitle" })).toBe("swap-horiz");
    expect(routeIcon({ say: "nightwaveTitle" })).toBe("podcasts");
    expect(routeIcon({ say: "vendorTitle", vendor: "Nightwave" })).toBe("podcasts");
  });

  it("tells a syndicate from a vendor, and a vaulted relic from one that drops", () => {
    const syndicates = new Set(["New Loka"]);
    expect(routeIcon({ say: "vendorTitle", vendor: "New Loka" }, syndicates)).toBe("handshake");
    expect(routeIcon({ say: "vendorTitle", vendor: "Baro" }, syndicates)).toBe("storefront");
    const relic = { say: "openRelicTitle", relic: "Axi A1 Relic" } as const;
    expect(routeIcon({ ...relic, vaulted: true })).toBe("event-busy");
    expect(routeIcon({ ...relic, vaulted: false })).toBe("hexagon");
  });

  it("puts short odds at the edge and a long price under the title", () => {
    expect(oddsOf("~4 Runs · Rotation C", "Venus")).toEqual({
      odds: "~4 Runs",
      rotation: "Rotation C",
      price: "",
    });
    expect(oddsOf("150 Lyroic Bridge, 150 Ren Hypercore", "Buy it from Marie").price).toBe(
      "150 Lyroic Bridge, 150 Ren Hypercore",
    );
    expect(oddsOf("Your foundry", "Your Foundry").odds).toBe("");
  });
});
