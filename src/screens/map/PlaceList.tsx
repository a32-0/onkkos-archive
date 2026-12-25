"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";

import { MAP } from "@/content/system";
import { VOICE } from "@/content/voice";
import { takeOff } from "@/screens/shell/journey";
import { Link } from "@/screens/shell/Link";
import { Divider } from "@/ui/Divider/Divider";
import { EmptyState } from "@/ui/EmptyState/EmptyState";
import { ICONS } from "@/ui/Icon/language";
import { List, ListEntry } from "@/ui/List/List";
import { animate } from "@/ui/motion";
import { OnkkoLine } from "@/ui/OnkkoLine/OnkkoLine";
import { PlaceRow } from "@/ui/PlaceRow/PlaceRow";
import { SearchField } from "@/ui/SearchField/SearchField";
import { Segmented } from "@/ui/Segmented/Segmented";

import { sectionsFor } from "./place-search";
import styles from "./Map.module.css";
import type { PlaceListSystem } from "./state";

const ORB_MS = 320;

export function PlaceList({
  systems,
  onView,
  voice,
}: {
  systems: readonly PlaceListSystem[];
  onView: string;
  voice: boolean;
}) {
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState(onView);
  const system = systems.find((one) => one.id === chosen);
  const typed = query.trim();
  const sections = sectionsFor(systems, chosen, typed);

  const [first, ...others] = systems
    .filter((one) => one.listed)
    .map((one) => ({ value: one.id, label: one.name }));

  const places = useRef<HTMLDivElement>(null);
  const shown = useRef(chosen);
  useLayoutEffect(() => {
    if (shown.current === chosen) return;
    shown.current = chosen;
    for (const orb of places.current?.querySelectorAll("[data-orb]") ?? []) {
      animate(orb, [{ transform: "scale(0.7)" }, { transform: "none" }], ORB_MS);
    }
  }, [chosen]);

  const choose = (id: string) => {
    setChosen(id);
    setQuery("");
  };

  const leave = (event: MouseEvent) => {
    const link = (event.target as Element).closest("a");
    const orb = link?.querySelector("[data-orb]");
    const row = sections
      .flatMap((section) => section.rows)
      .find((one) => one.href === link?.getAttribute("href"));
    if (row && orb) takeOff(event, row.name, orb);
  };

  return (
    <div className={styles.list}>
      <div className={styles.intro}>
        {voice && <OnkkoLine place="top" line={VOICE.farewell} />}
        <h2 className={styles.title}>{MAP.chooseLocation}</h2>
        <p className={styles.lead}>{MAP.switchAnyTime}</p>
      </div>
      {first && others.length > 0 && (
        <Segmented
          label={MAP.systems}
          options={[first, ...others]}
          chosen={typed ? null : chosen}
          onChoose={choose}
          wide
        />
      )}
      <SearchField
        label={MAP.searchLabel}
        placeholder={MAP.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {sections.length === 0 ? (
        <EmptyState icon={ICONS.empty.noMatch} title={MAP.noPlace} line={MAP.noPlaceLine(typed)} />
      ) : (
        <div ref={places} className={styles.places} onClickCapture={leave}>
          {sections.map((section) => (
            <div key={section.title ?? section.label} className={styles.section}>
              {section.title !== null && <Divider label={section.title} />}
              <List label={section.label}>
                {section.rows.map((row) => (
                  <ListEntry key={row.name}>
                    <PlaceRow
                      href={row.href}
                      name={row.name}
                      orb={row.orb}
                      count={row.count}
                      mastered={row.mastered}
                      startHere={row.startHere}
                      isNew={row.isNew}
                      gap={row.gap}
                      note={row.note}
                      onView={row.onView}
                      link={Link}
                    />
                  </ListEntry>
                ))}
              </List>
            </div>
          ))}
        </div>
      )}
      {!typed && system?.more && (
        <EmptyState
          icon={ICONS.empty.beyondReach}
          title={system.more.title}
          line={system.more.line}
        />
      )}
    </div>
  );
}
