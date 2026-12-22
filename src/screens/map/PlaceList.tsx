"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";

import { MAP } from "@/content/system";
import { VOICE } from "@/content/voice";
import { systemOpened, takeOff } from "@/screens/shell/journey";
import { Link } from "@/screens/shell/Link";
import { EmptyState } from "@/ui/EmptyState/EmptyState";
import { fit } from "@/ui/fit";
import { Icon } from "@/ui/Icon/Icon";
import { animate } from "@/ui/motion";
import { List, ListEntry } from "@/ui/List/List";
import { OnkkoLine } from "@/ui/OnkkoLine/OnkkoLine";
import { Orb } from "@/ui/Orb/Orb";
import { PlaceRow } from "@/ui/PlaceRow/PlaceRow";
import { SearchField } from "@/ui/SearchField/SearchField";

import styles from "./Map.module.css";
import type { PlaceListSystem } from "./state";
import { ICONS } from "@/ui/Icon/language";

const ORB_MS = 320;

export function PlaceList({
  system,
  systemsHref,
  voice,
}: {
  system: PlaceListSystem;
  systemsHref: string;
  voice: boolean;
}) {
  const [query, setQuery] = useState("");
  const typed = query.trim().toLowerCase();
  const rows = typed
    ? system.rows.filter((row) => row.name.toLowerCase().includes(typed))
    : system.rows.filter((row) => row.listed);

  const places = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!systemOpened()) return;
    for (const orb of places.current?.querySelectorAll("[data-orb]") ?? []) {
      animate(orb, [{ transform: "scale(0.7)" }, { transform: "none" }], ORB_MS);
    }
  }, []);

  const leave = (event: MouseEvent) => {
    const link = (event.target as Element).closest("a");
    const orb = link?.querySelector("[data-orb]");
    const row = rows.find((one) => one.href === link?.getAttribute("href"));
    if (row && orb) takeOff(event, row.name, orb);
  };

  return (
    <div className={styles.list}>
      <div className={styles.intro}>
        {voice && <OnkkoLine place="top" line={VOICE.farewell} />}
        <h2 className={styles["place-title"]}>{MAP.chooseLocation}</h2>
        <p className={styles.lead}>{MAP.switchAnyTime}</p>
      </div>
      <Link href={systemsHref} className={styles.system}>
        <Orb color={system.orb} size="s" />
        <span className={styles["system-text"]}>
          <span className={styles["system-kicker"]}>{MAP.changeSystem}</span>
          <span className={styles["system-name"]} style={fit(system.name)}>
            {system.name}
          </span>
        </span>
        <span className={styles.chevron}>
          <Icon name={ICONS.control.back} />
        </span>
      </Link>
      <SearchField
        label={MAP.searchLabel}
        placeholder={MAP.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {rows.length === 0 ? (
        <EmptyState
          icon={ICONS.empty.noMatch}
          title={MAP.noPlace}
          line={MAP.noPlaceLine(system.name, query.trim())}
        />
      ) : (
        <div ref={places} onClickCapture={leave}>
          <List label={system.name}>
            {rows.map((row) => (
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
                  onView={row.onView}
                  link={Link}
                />
              </ListEntry>
            ))}
          </List>
        </div>
      )}
      {!typed && system.more && (
        <EmptyState
          icon={ICONS.empty.beyondReach}
          title={system.more.title}
          line={system.more.line}
        />
      )}
    </div>
  );
}
