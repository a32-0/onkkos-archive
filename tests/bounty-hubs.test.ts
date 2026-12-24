import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

interface Hub {
  name: string;
  place: string;
  area: string | null;
  giver: string | null;
}

const vendor = (file: string): unknown =>
  JSON.parse(readFileSync(path.join(process.cwd(), "data", "vendor", file), "utf8"));

const { hubs, bounties } = vendor("wiki-bounties.json") as {
  hubs: Hub[];
  bounties: Record<string, Record<string, string[]>>;
};
const { places } = vendor("place-rewards.json") as {
  places: Record<string, { node: string; mission: string | null }[]>;
};
const { nodes } = vendor("wiki-nodes.json") as {
  nodes: { name: string; planet: string | null; type: string | null }[];
};

describe("wiki-bounties.json relates every bounty to its hub", () => {
  it("every bounty of the drop tables has a hub on its own place", () => {
    const lost = Object.entries(places).flatMap(([place, entries]) =>
      entries
        .filter((entry) => entry.mission === "Bounty" || /\bBounty\b/.test(entry.node))
        .filter((entry) => {
          const own = bounties[place]?.[entry.node] ?? [];
          const known = own.every((name) =>
            hubs.some((hub) => hub.name === name && hub.place === place),
          );
          return own.length === 0 || !known;
        })
        .map((entry) => `${place}: ${entry.node}`),
    );
    expect(lost).toEqual([]);
  });

  it("every hub the wiki lists has a bounty, so no table is missing", () => {
    const used = new Set(Object.values(bounties).flatMap((one) => Object.values(one).flat()));
    expect(hubs.map((hub) => hub.name).filter((name) => !used.has(name))).toEqual([]);
  });

  it("every hub is one of the Star Chart's", () => {
    const lost = hubs.filter(
      (hub) =>
        !nodes.some(
          (node) => node.type === "Hub" && node.name === hub.name && node.planet === hub.place,
        ),
    );
    expect(lost).toEqual([]);
  });

  it("tells apart the two hubs of Deimos", () => {
    const deimos = bounties["Deimos"] ?? {};
    const hubOf = (part: string) => [
      ...new Set(
        Object.entries(deimos)
          .filter(([tier]) => tier.includes(part))
          .flatMap(([, names]) => names),
      ),
    ];
    expect(hubOf("Cambion Drift")).toEqual(["Necralisk"]);
    expect(hubOf("Isolation Vault")).toEqual(["Necralisk"]);
    expect(hubOf("Entrati Lab")).toEqual(["Sanctum Anatomica"]);
  });
});
