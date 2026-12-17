import "server-only";

import { APP_NEWS } from "@/content/app-news";
import { appVersion } from "@/infra/edition";
import type { Screen } from "@/infra/screen";
import { readNewsSeen, readTourSeen } from "@/infra/session";
import type { ShellChrome } from "@/screens/shell/voice";

import { disconnect, endNews, endTour, resetTour, setOnkko } from "./actions";
import { playerOf, voiceOf } from "./screen";

async function newsDue(): Promise<boolean> {
  const version = appVersion();
  return version === APP_NEWS.version && (await readNewsSeen()) !== version;
}

export async function chromeOf(screen: Screen): Promise<ShellChrome> {
  const tour = !(await readTourSeen());
  return {
    player: playerOf(screen),
    voice: await voiceOf(screen),
    tour,
    news: !tour && (await newsDue()),
    disconnect,
    setOnkko,
    endTour,
    endNews,
    resetTour,
  };
}
