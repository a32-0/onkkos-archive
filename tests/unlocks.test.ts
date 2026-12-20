import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { unlocksOf } from "@/app/unlocks";
import { UNLOCKS } from "@/content/unlocks";
import { confirmedQuests } from "@/domain/narrative/evidence";
import { toDisplayProfile } from "@/domain/profile/display";
import { unlocksBetween } from "@/domain/profile/unlocks";
import type { RawProfile } from "@/domain/types/profile";
import { loadEvidenceRules } from "@/infra/narrative/evidence-load";
import { loadSystems, placeCatalog } from "@/infra/place/load";
import { forgetPreviousRead, forgetStoredProfile, readPrevious } from "@/infra/profile/read";
import type { Screen } from "@/infra/screen";
import { flush, memoryStore } from "@/infra/store/memory";
import { keepProfile, keepReading } from "@/infra/profile/cache";

import { testGraph } from "./helpers";

const ACCOUNT_ID = "0f0f0f0f0f0f0f0f0f0f0f0f";
const entries = placeCatalog().entries;
const ember = entries.get("Ember")!;
const FULL = 900_000;
const VENUS = { Tag: "EarthToVenusJunction", Completes: 1 };
const TAU = { Name: "CompleteTauQuestTitleChallenge", Progress: 1 };

const RANKED = { Name: "MR7TitleChallenge", Progress: 1 };
const HELMINTH = {
  Abilities: [{ type: "/Lotus/Powersuits/PowersuitAbilities/HelminthStrengthAbility", used: 1 }],
};

const START: RawProfile = {
  PlayerLevel: 8,
  Missions: [{ Tag: "SolNode27", Completes: 1 }],
  LoadOutInventory: { XPInfo: [{ ItemType: ember.uniqueName, XP: 1 }] },
};

const mastered = { LoadOutInventory: { XPInfo: [{ ItemType: ember.uniqueName, XP: FULL }] } };

function screenOf(profile: RawProfile): Screen {
  return {
    accountId: ACCOUNT_ID,
    profile,
    display: toDisplayProfile(profile),
    graph: testGraph(),
    confirmedQuests: confirmedQuests(loadEvidenceRules(), profile),
    cached: true,
    fetchedAt: Date.now(),
    failedAt: null,
    toast: null,
  };
}

async function after(change: RawProfile) {
  const now = { ...START, ...change };
  await keepReading(memoryStore, ACCOUNT_ID, START);
  await keepReading(memoryStore, ACCOUNT_ID, now);
  return unlocksOf(screenOf(now));
}

beforeEach(() => {
  flush();
  vi.stubEnv("WF_PROFILE_SOURCE", "live");
  vi.stubGlobal("fetch", async () => Response.json({}));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("what a new reading unlocked (BR-96)", () => {
  it("says nothing on the first reading", async () => {
    await keepReading(memoryStore, ACCOUNT_ID, START);
    expect(await unlocksOf(screenOf(START))).toBeNull();
  });

  it("names a new rank and points at the next one", async () => {
    const view = await after({ PlayerLevel: 9 });
    expect(view).toMatchObject({
      more: 0,
      shown: [
        {
          mark: { kind: "rank", seal: "9" },
          state: "New rank",
          name: "Mastery Rank 9",
          next: "Rank 10 is next.",
          action: "See the way to Rank 10",
          href: "/goals/rank",
        },
      ],
    });
  });

  it("names a planet whose junction is cleared, with its sphere", async () => {
    const view = await after({ Missions: [...START.Missions!, VENUS] });
    expect(view?.shown).toHaveLength(1);
    expect(view?.shown[0]).toMatchObject({
      mark: { kind: "place", orb: "#e8a33d" },
      state: "New on the Star Chart",
      name: "Venus",
      action: "Go to Venus",
      href: "/system?system=origin&place=Venus",
    });
    expect(view?.shown[0]?.next).toMatch(/^\d+ things to master here\.$/);
  });

  it("names a milestone with its own icon and opens the place it gives", async () => {
    const view = await after({ ChallengeProgress: [TAU] });
    const tau = view?.shown.find((one) => one.key === "milestone:play_tau");
    expect(tau).toMatchObject({
      mark: { kind: "icon", icon: "rocket-launch" },
      state: "Milestone reached",
      name: "Tau completed",
      next: "Fornax and Perita are open to you.",
      action: "Go to Fornax",
    });
    expect(tau?.href).toContain("place=Fornax");
  });

  it("names the Helminth once one of its abilities was used", async () => {
    const view = await after({ Stats: HELMINTH });
    expect(view?.shown).toHaveLength(1);
    expect(view?.shown[0]).toMatchObject({
      mark: { kind: "icon", icon: "biotech" },
      state: "Milestone reached",
      name: "Helminth built",
      next: "You can now swap one ability of any Warframe.",
      href: "/goals",
    });
  });

  it("has words for every milestone, and a place that exists for each button", () => {
    expect(Object.keys(UNLOCKS.milestones).sort()).toEqual(Object.keys(testGraph().goals).sort());
    const places = loadSystems().systems.flatMap((one) => (one.released ? one.places : []));
    for (const { place } of Object.values(UNLOCKS.milestones)) {
      if (place) expect(places).toContain(place);
    }
  });

  it("names an item when it reaches its last rank, never when it is only obtained", async () => {
    const view = await after(mastered);
    expect(view?.shown).toHaveLength(1);
    expect(view?.shown[0]).toMatchObject({ state: "Mastered", name: "Ember" });
    expect(view?.shown[0]?.mark.kind).not.toBe("place");
    flush();
    expect(
      await after({
        LoadOutInventory: {
          XPInfo: [
            ...START.LoadOutInventory!.XPInfo!,
            { ItemType: entries.get("Excalibur")!.uniqueName, XP: 1 },
          ],
        },
      }),
    ).toBeNull();
  });

  it("shows four at once, the rank first, and counts the rest", async () => {
    const many = ["Ember", "Excalibur", "Mag", "Volt", "Rhino"].map((name) => ({
      ItemType: entries.get(name)!.uniqueName,
      XP: FULL,
    }));
    const view = await after({ PlayerLevel: 9, LoadOutInventory: { XPInfo: many } });
    expect(view?.shown.map((one) => one.name)).toEqual([
      "Mastery Rank 9",
      "Ember",
      "Excalibur",
      "Mag",
    ]);
    expect(view?.more).toBe(2);
  });

  it("compares nothing a private profile does not show", () => {
    const reading = (profile: RawProfile) => ({ profile, milestones: [] });
    expect(
      unlocksBetween(reading({}), reading({ ...START, PlayerLevel: 9 }), testGraph(), entries),
    ).toEqual([]);
  });
});

describe("the reading kept to compare (spec 11)", () => {
  it("stays the oldest one until the notice is closed, and then goes", async () => {
    await keepReading(memoryStore, ACCOUNT_ID, START);
    await keepReading(memoryStore, ACCOUNT_ID, { ...START, PlayerLevel: 9 });
    await keepReading(memoryStore, ACCOUNT_ID, { ...START, PlayerLevel: 10 });
    expect((await readPrevious(ACCOUNT_ID))?.PlayerLevel).toBe(8);
    await forgetPreviousRead(ACCOUNT_ID);
    expect(await readPrevious(ACCOUNT_ID)).toBeNull();
  });

  it("goes at once when nothing was unlocked", async () => {
    expect(await after({})).toBeNull();
    expect(await readPrevious(ACCOUNT_ID)).toBeNull();
  });

  it("goes on Disconnect", async () => {
    await keepReading(memoryStore, ACCOUNT_ID, START);
    await keepReading(memoryStore, ACCOUNT_ID, { ...START, PlayerLevel: 9 });
    await forgetStoredProfile(ACCOUNT_ID);
    expect(await readPrevious(ACCOUNT_ID)).toBeNull();
  });

  it("never compares with a reading that kept other fields", async () => {
    await keepProfile(memoryStore, ACCOUNT_ID, {
      profile: { ...START, ChallengeProgress: [RANKED] },
      shape: "DisplayName",
      readAt: Date.now(),
    });
    await keepReading(memoryStore, ACCOUNT_ID, { ...START, PlayerLevel: 9 });
    expect(await readPrevious(ACCOUNT_ID)).toBeNull();
  });

  it("compares with a reading versions 2.0.0 to 2.4.0 kept, which carried no mark", async () => {
    const before = { ...START, ChallengeProgress: [RANKED] };
    const now = { ...before, Stats: HELMINTH };
    await keepProfile(memoryStore, ACCOUNT_ID, { profile: before, readAt: Date.now() });
    await keepReading(memoryStore, ACCOUNT_ID, now);
    const view = await unlocksOf(screenOf(now));
    expect(view?.shown.map((one) => one.key)).toEqual(["milestone:build_helminth"]);
  });

  it("never compares with a reading from before 2.0.0, which kept no proof of a milestone", async () => {
    const now = { ...START, ChallengeProgress: [TAU], Stats: HELMINTH };
    await keepProfile(memoryStore, ACCOUNT_ID, { profile: START, readAt: Date.now() });
    await keepReading(memoryStore, ACCOUNT_ID, now);
    expect(await unlocksOf(screenOf(now))).toBeNull();
  });
});
