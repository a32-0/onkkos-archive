"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

import { animate } from "../motion";
import styles from "./Unlock.module.css";
import { toneOf, UnlockMark, type UnlockMarkView } from "./UnlockMark";

const RING_EASE = "cubic-bezier(0.5, 0, 0.2, 1)";

function light(root: HTMLElement): void {
  const find = (part: string) => root.querySelector(`[data-${part}]`);
  const mark = find("mark");
  const ring = find("draw");
  const glow = find("glow");
  if (mark) {
    animate(
      mark,
      [
        { opacity: 0.18, transform: "scale(0.86)" },
        { opacity: 0.18, transform: "scale(0.86)", offset: 0.2 },
        { opacity: 1, transform: "scale(1.06)", offset: 0.65 },
        { opacity: 1, transform: "none" },
      ],
      760,
      { delay: 300 },
    );
  }
  if (ring) {
    animate(ring, [{ strokeDasharray: "0 100" }, { strokeDasharray: "100 100" }], 720, {
      delay: 340,
      easing: RING_EASE,
    });
  }
  if (glow) {
    animate(
      glow,
      [
        { opacity: 0, transform: "scale(0.5)" },
        { opacity: 0.6, transform: "scale(1.12)", offset: 0.5 },
        { opacity: 0.22, transform: "none" },
      ],
      1300,
      { delay: 620 },
    );
  }
  root.querySelectorAll("[data-word]").forEach((word, index) =>
    animate(
      word,
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "none" },
      ],
      340,
      { delay: 420 + index * 70 },
    ),
  );
}

export function useLight(): RefObject<HTMLDivElement | null> {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (root.current) light(root.current);
  }, []);
  return root;
}

export function UnlockArt({ mark }: { mark: UnlockMarkView }) {
  return (
    <span className={`${styles.art} ${styles[toneOf(mark)]}`}>
      <span className={styles.glow} data-glow aria-hidden />
      <span className={styles.lit} data-mark>
        <UnlockMark mark={mark} hero />
      </span>
    </span>
  );
}
