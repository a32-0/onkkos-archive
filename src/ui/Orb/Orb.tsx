import type { CSSProperties } from "react";

import styles from "./Orb.module.css";

export type OrbSize = "xs" | "s" | "row" | "m" | "hero" | "l";

export function Orb({
  color,
  size,
  live = false,
}: {
  color: string | null;
  size: OrbSize;
  live?: boolean;
}) {
  return (
    <span
      className={live ? `${styles[size]} ${styles.live}` : styles[size]}
      style={color ? ({ "--orb-color": color } as CSSProperties) : undefined}
      data-orb
      aria-hidden
    />
  );
}
