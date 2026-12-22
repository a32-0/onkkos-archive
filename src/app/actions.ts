"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { isChoice, type Choice } from "@/domain/choice";
import { normalizeAccountId } from "@/domain/profile/account-id";
import type { RawProfile } from "@/domain/types/profile";
import type { UpdateState } from "@/domain/types/update-state";
import { askUpdates, restartToUpdate } from "@/infra/app-updates";
import { tellZoom } from "@/infra/app-zoom";
import { zoomFrom } from "@/domain/zoom";
import { appVersion } from "@/infra/edition";
import { DEMO_ACCOUNT_IDS } from "@/infra/profile/fixture-source";
import { forgetPreviousRead, forgetStoredProfile, readProfile } from "@/infra/profile/read";
import { sinceFrom } from "@/domain/since";
import {
  forgetAccount,
  forgetTour,
  readAccountId,
  readNewsSeen,
  readPage,
  writeAccountId,
  writeConnected,
  writeMotion,
  writeNewsSeen,
  writeOnkko,
  writeRelief,
  writeSince,
  writeTourSeen,
} from "@/infra/session";
import { catchUpAt, connectAfter, ROUTES } from "@/routes";
import type { ConnectState } from "@/screens/connect/state";

import { entranceAfter } from "./screen";

async function startNews(): Promise<void> {
  const version = appVersion();
  if (version && (await readNewsSeen()) === null) await writeNewsSeen(version);
}

async function entranceOf(accountId: string, profile: RawProfile): Promise<string> {
  const returning = (await readAccountId()) === accountId;
  return (returning ? await readPage() : null) ?? entranceAfter(profile);
}

export async function connect(_previous: ConnectState, form: FormData): Promise<ConnectState> {
  const typed = form.get("accountId");
  const value = typeof typed === "string" ? typed : "";
  const accountId = normalizeAccountId(value);
  if (!accountId) return { value, reason: "invalid-id", retryAt: null };

  const read = await readProfile(accountId);
  if (!read.ok) {
    const retryAt =
      read.retryAfterSeconds === undefined
        ? null
        : Math.floor(Date.now() / 1000) + read.retryAfterSeconds;
    return { value, reason: read.reason, retryAt };
  }

  const entrance = await entranceOf(accountId, read.profile);
  await startNews();
  await writeAccountId(accountId);
  await writeConnected();
  redirect(entrance);
}

export async function demo(form: FormData): Promise<void> {
  const accountId = form.get("profile") === "ordis" ? DEMO_ACCOUNT_IDS.ordis : DEMO_ACCOUNT_IDS.cy;
  const read = await readProfile(accountId);
  if (!read.ok) redirect(connectAfter(read.reason, null));
  const entrance = await entranceOf(accountId, read.profile);
  await startNews();
  await writeAccountId(accountId);
  redirect(entrance);
}

export async function resume(form: FormData): Promise<void> {
  const step = form.get("step") === "resume" ? "resume" : null;
  const since = sinceFrom(form.get("since"), new Date());
  if (!since) redirect(catchUpAt(step));
  await writeSince(since);
  redirect(catchUpAt(step && "summary"));
}

export async function remeasure(form: FormData): Promise<void> {
  const since = sinceFrom(form.get("since"), new Date());
  if (since) await writeSince(since);
  redirect(ROUTES.system);
}

export async function disconnect(): Promise<void> {
  const accountId = await readAccountId();
  if (accountId) await forgetStoredProfile(accountId);
  await forgetAccount();
  redirect(ROUTES.connect);
}

async function choose(
  form: FormData,
  name: string,
  write: (choice: Choice) => Promise<void>,
): Promise<void> {
  const choice = form.get(name);
  if (!isChoice(choice)) return;
  await write(choice);
  refresh();
}

export async function setOnkko(form: FormData): Promise<void> {
  await choose(form, "onkko", writeOnkko);
}

export async function setRelief(form: FormData): Promise<void> {
  await choose(form, "relief", writeRelief);
}

export async function setMotion(form: FormData): Promise<void> {
  await choose(form, "motion", writeMotion);
}

export async function endTour(): Promise<void> {
  await writeTourSeen();
}

export async function endNews(): Promise<void> {
  const version = appVersion();
  if (version) await writeNewsSeen(version);
}

export async function endUnlocks(): Promise<void> {
  const accountId = await readAccountId();
  if (accountId) await forgetPreviousRead(accountId);
  refresh();
}

export async function resetTour(): Promise<void> {
  await forgetTour();
  redirect(ROUTES.system);
}

export async function checkUpdates(): Promise<UpdateState> {
  return appVersion() ? askUpdates() : { state: "unreachable" };
}

export async function restartNow(): Promise<void> {
  if (appVersion()) restartToUpdate();
}

export async function setZoom(form: FormData): Promise<void> {
  if (appVersion()) tellZoom(zoomFrom(form.get("zoom")));
}
