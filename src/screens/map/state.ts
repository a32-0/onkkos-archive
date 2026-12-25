import type { BeyondWords } from "@/content/reach";
import type { IconName } from "@/ui/Icon/glyphs";
import type { PlaceOverviewKind } from "@/ui/PlaceOverview/PlaceOverview";
import type { RowCount } from "@/ui/PlaceRow/PlaceRow";

export type Lens = "left" | "mastered" | "new";

export interface MapTileView {
  name: string;
  href: string;
  art: string | null;
  reading: string;
  place: string;
  left: boolean;
  mastered: boolean;
  fresh: boolean;
  beyond: boolean;
}

export interface MapGroupView {
  id: string;
  key: string;
  lenses: boolean;
  mastered: boolean;
  name: string;
  icon: string | null;
  symbol?: IconName;
  tiles: MapTileView[];
  more: { left: BeyondWords | null; fresh: BeyondWords | null };
}

interface MapSectionView {
  id: string;
  label: string;
  groups: MapGroupView[];
}

interface PlaceOverviewView {
  orb: string | null;
  done: number;
  readable: number;
  count: string;
  label: string;
  progressLabel: string;
  left?: { caption: string; kinds: readonly PlaceOverviewKind[] };
  nothing?: { title: string; line: string };
}

export interface PlaceRowView {
  name: string;
  href: string;
  orb: string | null;
  count?: RowCount;
  mastered?: string;
  startHere?: string;
  isNew?: string;
  gap?: string;
  note?: string;
  listed: boolean;
  onView: boolean;
}

export interface PlaceSectionView {
  title: string | null;
  rows: PlaceRowView[];
}

export interface PlaceListSystem {
  id: string;
  name: string;
  listed: boolean;
  sections: PlaceSectionView[];
  more: { title: string; line: string } | null;
}

export interface MapView {
  place: string;
  systemName: string;
  overview: PlaceOverviewView;
  empty: Record<Lens, { title: string; line: string }>;
  sections: MapSectionView[];
  system: string;
  places: PlaceListSystem[];
}
