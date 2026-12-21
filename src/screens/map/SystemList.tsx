"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition, type MouseEvent } from "react";

import { MAP } from "@/content/system";
import { VOICE } from "@/content/voice";
import { placesRoute } from "@/routes";
import { openSystem } from "@/screens/shell/journey";
import { plainClick } from "@/ui/link";
import { Link } from "@/screens/shell/Link";
import { Wait } from "@/screens/shell/Wait";
import { animate, EASE, moves, settled } from "@/ui/motion";
import { List, ListEntry } from "@/ui/List/List";
import { EmptyState } from "@/ui/EmptyState/EmptyState";
import { OnkkoLine } from "@/ui/OnkkoLine/OnkkoLine";
import { SystemRow } from "@/ui/SystemRow/SystemRow";

import styles from "./Map.module.css";
import type { SystemRowView } from "./state";
import { ICONS } from "@/ui/Icon/language";

const ORBIT_MS = 760;
const ORBIT_STEPS = 24;

function orbit(): Keyframe[] {
  return Array.from({ length: ORBIT_STEPS + 1 }, (_, step) => {
    if (step % ORBIT_STEPS === 0) return { transform: "none", zIndex: 1 };
    const turn = Math.PI / 4 + (step / ORBIT_STEPS) * Math.PI * 2;
    const depth = Math.sin(turn);
    const x = Math.cos(turn) * 26 - 16;
    const y = depth * 15 - 16;
    return {
      transform: `translate(${x}px, ${y}px) scale(${0.8 + depth * 0.28})`,
      zIndex: depth < -0.1 ? -1 : 1,
    };
  });
}

export function SystemList({
  systems,
  more,
  chosen,
  system,
  place,
  voice,
}: {
  systems: readonly SystemRowView[];
  more: { title: string; line: string } | null;
  chosen: string;
  system: string;
  place: string;
  voice: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const busy = useRef(false);

  const open = (event: MouseEvent) => {
    const link = (event.target as Element).closest("a");
    const href = link?.getAttribute("href");
    const satellite = link?.querySelector("[data-satellite]");
    if (!href || !satellite || !plainClick(event) || !moves()) return;
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    void settled(animate(satellite, orbit(), ORBIT_MS, { easing: EASE.orbit })).then((done) => {
      busy.current = false;
      if (!done || !satellite.isConnected) return;
      openSystem();
      start(() => router.push(href));
    });
  };

  return (
    <div className={styles.list}>
      {pending && <Wait />}
      <div className={styles.intro}>
        {voice && <OnkkoLine place="top" line={VOICE.farewell} />}
        <h2 className={styles.title}>{MAP.chooseSystem}</h2>
        <p className={styles.lead}>{MAP.switchAnyTime}</p>
      </div>
      <div onClickCapture={open}>
        <List label={MAP.systems}>
          {systems.map((row) => (
            <ListEntry key={row.id}>
              <SystemRow
                href={placesRoute(system, place, row.id)}
                name={row.name}
                orb={row.orb}
                satellite={row.satellite}
                count={row.count}
                mastered={row.mastered}
                startHere={row.startHere}
                soon={row.soon}
                onView={row.id === chosen}
                link={Link}
              />
            </ListEntry>
          ))}
        </List>
      </div>
      {more && <EmptyState icon={ICONS.empty.beyondReach} title={more.title} line={more.line} />}
    </div>
  );
}
