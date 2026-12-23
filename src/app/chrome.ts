import "server-only";

import { APP_NEWS } from "@/content/app-news";
import { appVersion } from "@/infra/edition";
import type { Screen } from "@/infra/screen";
import { readMotion, readNewsSeen, readRelief, readTourSeen } from "@/infra/session";
import type { ShellChrome } from "@/screens/shell/voice";

import {
  disconnect,
  endNews,
  endTour,
  endUnlocks,
  resetTour,
  setMotion,
  setOnkko,
  setRelief,
} from "./actions";
import { playerOf, voiceOf } from "./screen";
import { unlocksOf } from "./unlocks";

async function newsDue(): Promise<boolean> {
  const version = appVersion();
  return version === APP_NEWS.version && (await readNewsSeen()) !== version;
}

export async function chromeOf(screen: Screen): Promise<ShellChrome> {
  const tour = !(await readTourSeen());
  const news = !tour && (await newsDue());
  return {
    player: playerOf(screen),
    voice: await voiceOf(screen),
    relief: (await readRelief()) ?? "on",
    motion: await readMotion(),
    keepsSpot: appVersion() !== null,
    tour,
    news,
    unlocks: tour || news ? null : await unlocksOf(screen),
    disconnect,
    setOnkko,
    setRelief,
    setMotion,
    endTour,
    endNews,
    endUnlocks,
    resetTour,
  };
}
