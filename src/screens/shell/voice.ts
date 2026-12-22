import type { Choice } from "@/domain/choice";

import type { ShellPlayer } from "./read-cycle";
import type { UnlocksView } from "./unlocks-view";

export interface OnkkoVoice {
  met: boolean;
  on: boolean;
}

export interface ShellChrome {
  player: ShellPlayer;
  voice: OnkkoVoice;
  relief: Choice;
  motion: Choice | null;
  keepsSpot: boolean;
  tour: boolean;
  news: boolean;
  unlocks: UnlocksView | null;
  disconnect: () => Promise<void>;
  setOnkko: (form: FormData) => Promise<void>;
  setRelief: (form: FormData) => Promise<void>;
  setMotion: (form: FormData) => Promise<void>;
  endTour: () => Promise<void>;
  endNews: () => Promise<void>;
  endUnlocks: () => Promise<void>;
  resetTour: () => Promise<void>;
}
