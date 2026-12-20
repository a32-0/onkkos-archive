import "server-only";

import { gunzipSync, gzipSync } from "node:zlib";

import {
  INVENTORY_FIELDS,
  KEPT_ABILITY_PREFIXES,
  PRESENCE_FIELDS,
  PROFILE_FIELDS,
  TITLE_CHALLENGE_SUFFIX,
} from "@/domain/profile/fields";
import type { RawProfile } from "@/domain/types/profile";
import { storeKeys, type Store } from "@/infra/store/store";

export const PROFILE_TTL_MS = 12 * 60 * 60 * 1000;
const PROFILE_KEEP_MS = 365 * 24 * 60 * 60 * 1000;

const MIN_TTL_MS = 60_000;
const DEFAULT_TTL_MS = 600_000;
const MAX_TTL_MS = 24 * 60 * 60 * 1000;
const LOCK_TTL_MS = 20_000;

const SHAPE = [
  ...PROFILE_FIELDS,
  ...INVENTORY_FIELDS,
  ...PRESENCE_FIELDS,
  TITLE_CHALLENGE_SUFFIX,
  ...KEPT_ABILITY_PREFIXES,
].join("|");

const UNMARKED_SHAPE =
  "DisplayName|PlayerLevel|Created|Missions|Affiliations|LoadOutInventory|PlayerSkills|UnlockedOperator|GuildId|ActiveAvatarImageType|XPInfo|GuildId|TitleChallenge|/Lotus/Powersuits/PowersuitAbilities/Helminth";

export interface StoredProfile {
  profile: RawProfile;
  shape?: string;
  readAt: number;
  triedAt?: number;
}

export function nextTryAt(stored: StoredProfile): number {
  return Math.max(stored.readAt, stored.triedAt ?? 0) + PROFILE_TTL_MS;
}

export function ttlFromCacheControl(header: string | null): number {
  if (!header) return DEFAULT_TTL_MS;
  const match = /max-age\s*=\s*(\d+)/i.exec(header);
  if (!match?.[1]) return DEFAULT_TTL_MS;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds)) return DEFAULT_TTL_MS;
  return Math.min(Math.max(seconds * 1000, MIN_TTL_MS), MAX_TTL_MS);
}

export function decodeProfile(value: string | null | undefined): StoredProfile | null {
  if (!value) return null;
  try {
    return JSON.parse(gunzipSync(Buffer.from(value, "base64")).toString("utf8")) as StoredProfile;
  } catch {
    return null;
  }
}

function shapeOf({ shape, profile }: StoredProfile): string | null {
  if (shape !== undefined) return shape;
  return profile.ChallengeProgress || profile.Stats ? UNMARKED_SHAPE : null;
}

function comparable(stored: StoredProfile | null): stored is StoredProfile {
  return stored !== null && shapeOf(stored) === SHAPE;
}

export async function keepReading(store: Store, accountId: string, profile: RawProfile) {
  const [before] = await store.getMany([storeKeys.profile(accountId)]);
  if (before && comparable(decodeProfile(before))) {
    await store.setIfAbsent(storeKeys.previous(accountId), before, PROFILE_KEEP_MS);
  }
  const stored: StoredProfile = { profile, shape: SHAPE, readAt: Date.now() };
  await keepProfile(store, accountId, stored);
  return stored;
}

export async function previousProfile(store: Store, accountId: string): Promise<RawProfile | null> {
  const [value] = await store.getMany([storeKeys.previous(accountId)]);
  const before = decodeProfile(value);
  return comparable(before) ? before.profile : null;
}

export async function forgetPrevious(store: Store, accountId: string) {
  await store.remove(storeKeys.previous(accountId));
}

export async function keepProfile(store: Store, accountId: string, stored: StoredProfile) {
  const value = gzipSync(JSON.stringify(stored)).toString("base64");
  await store.set(storeKeys.profile(accountId), value, PROFILE_KEEP_MS);
}

export async function forgetProfile(store: Store, accountId: string) {
  await forgetPrevious(store, accountId);
  const key = storeKeys.profile(accountId);
  const [value] = await store.getMany([key]);
  const stored = decodeProfile(value);
  const left = stored ? nextTryAt(stored) - Date.now() : 0;
  if (left > 0 && value) await store.set(key, value, left);
  else await store.remove(key);
}

export async function keepNotFound(store: Store, accountId: string, ttlMs: number) {
  await store.set(storeKeys.notFound(accountId), "1", ttlMs);
}

export async function takeLock(store: Store, accountId: string): Promise<boolean> {
  return store.setIfAbsent(storeKeys.lock(accountId), crypto.randomUUID(), LOCK_TTL_MS);
}

export async function releaseLock(store: Store, accountId: string) {
  await store.remove(storeKeys.lock(accountId));
}
