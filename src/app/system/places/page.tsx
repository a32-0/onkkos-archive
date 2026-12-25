import type { Metadata } from "next";
import { chromeOf } from "@/app/chrome";
import { requireScreen } from "@/app/screen";
import { MAP } from "@/content/system";
import type { SearchParams } from "@/domain/types/next";
import { ROUTES } from "@/routes";
import { PlaceList } from "@/screens/map/PlaceList";
import { Shell } from "@/screens/shell/Shell";

import { PAGE_TITLES } from "@/content/app";
import { mapAt, mapOf } from "../map";

export const metadata: Metadata = { title: PAGE_TITLES.locations };

export default async function PlacesPage({ searchParams }: { searchParams: SearchParams }) {
  const screen = await requireScreen();
  const query = await searchParams;
  const { at, start } = await mapAt(screen, query, false);
  const { view } = await mapOf(screen, at, start);
  const chrome = await chromeOf(screen);
  return (
    <Shell
      chrome={chrome}
      tab="navigation"
      tabs
      bar={{ title: MAP.locations, back: ROUTES.system }}
    >
      <PlaceList systems={view.places} onView={view.system} voice={chrome.voice.on} />
    </Shell>
  );
}
