"use client";

import type { CSSProperties } from "react";

import styles from "./Unlock.module.css";
import { UnlockArt, useLight } from "./UnlockArt";
import { toneOf, type UnlockMarkView } from "./UnlockMark";

export function UnlockHero({
  id,
  mark,
  state,
  name,
  next,
}: {
  id: string;
  mark: UnlockMarkView;
  state: string;
  name: string;
  next: string;
}) {
  const root = useLight();
  const tone = toneOf(mark);
  const orb = mark.kind === "place" ? mark.orb : null;
  return (
    <div
      ref={root}
      className={`${styles.hero} ${styles[tone]}`}
      style={orb ? ({ "--unlock-glow": orb } as CSSProperties) : undefined}
    >
      <span className={styles.crest}>
        <UnlockArt mark={mark} />
      </span>
      <div id={`${id}-title`} className={styles.words}>
        <p className={styles.state} data-word>
          {state}
        </p>
        <h2 className={styles.name} data-word>
          {name}
        </h2>
      </div>
      <p id={`${id}-next`} className={styles.next} data-word>
        {next}
      </p>
    </div>
  );
}
