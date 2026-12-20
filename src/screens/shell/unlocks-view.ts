import type { UnlockMarkView } from "@/ui/Unlock/UnlockMark";

export interface UnlockView {
  key: string;
  mark: UnlockMarkView;
  state: string;
  name: string;
  next: string;
  action: string;
  href: string;
}

export interface UnlocksView {
  shown: UnlockView[];
  more: number;
}
