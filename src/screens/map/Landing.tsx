"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

import { animate, draw, EASE, settled } from "@/ui/motion";

import { fadeGhost, landing, onTheWay, type Flight } from "../shell/journey";
import styles from "./Map.module.css";

const RING_MS = 700;
const RING_AFTER_MS = 80;
const RING_AFTER_FLIGHT_MS = 400;
const FLIGHT_MS = 520;
const PART_MS = 320;

function partsOf(root: Element, planet: Element): Element[] {
  return [...root.children].flatMap((part) =>
    part.contains(planet) ? [...part.children].filter((one) => one !== planet) : [part],
  );
}

function arrive(root: HTMLElement, { from, ghost }: Flight): void {
  const planet = root.querySelector("[data-planet]");
  const orb = planet?.querySelector<HTMLElement>("[data-orb]");
  if (!planet || !orb) return;
  fadeGhost(ghost);

  const box = orb.getBoundingClientRect();
  const left = box.left;
  const top = box.top + window.scrollY;
  const scale = from.width / box.width;
  const x = from.left - left;
  const y = from.top - top;
  const flying = orb.cloneNode(true) as HTMLElement;
  flying.style.cssText += `;position:fixed;left:${left}px;top:${top}px;z-index:2;transform-origin:0 0;pointer-events:none`;
  document.body.append(flying);
  orb.style.visibility = "hidden";

  partsOf(root, planet).forEach((part, index) =>
    animate(
      part,
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      PART_MS,
      { delay: 160 + index * 30 },
    ),
  );
  const halo = planet.querySelector("[data-halo]");
  if (halo) animate(halo, [{ opacity: 0 }, { opacity: 0.08 }], 500, { delay: 420 });
  const ring = planet.querySelector("svg");
  if (ring) animate(ring, [{ opacity: 0 }, { opacity: 1 }], 200, { delay: 330 });

  const flight = animate(
    flying,
    [
      { transform: `translate(${x}px, ${y}px) scale(${scale})` },
      {
        transform: `translate(${x * 0.42}px, ${y * 0.36 - 14}px) scale(${scale + (1 - scale) * 0.62})`,
        offset: 0.45,
      },
      { transform: "none" },
    ],
    FLIGHT_MS,
    { easing: EASE.flight },
  );
  void settled(flight).then(() => {
    flying.remove();
    orb.style.visibility = "";
  });
}

export function Landing({ place, children }: { place: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const flown = useRef(false);

  useLayoutEffect(() => {
    if (!onTheWay() || !root.current) return;
    const flight = landing();
    if (flight?.place === place) {
      flown.current = true;
      arrive(root.current, flight);
    }
    return draw(
      root.current,
      RING_MS,
      flown.current ? RING_AFTER_FLIGHT_MS : RING_AFTER_MS,
      EASE.fill,
    );
  }, [place]);

  return (
    <div ref={root} className={styles.main}>
      {children}
    </div>
  );
}
