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
  performance: Choice;
  keepsSpot: boolean;
  tour: boolean;
  news: boolean;
  unlocks: UnlocksView | null;
  disconnect: () => Promise<void>;
  setOnkko: (form: FormData) => Promise<void>;
  setPerformance: (form: FormData) => Promise<void>;
  endTour: () => Promise<void>;
  endNews: () => Promise<void>;
  endUnlocks: () => Promise<void>;
  resetTour: () => Promise<void>;
}
