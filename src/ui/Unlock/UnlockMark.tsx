import { GameIcon } from "../GameIcon/GameIcon";
import type { IconName } from "../Icon/glyphs";
import { Icon } from "../Icon/Icon";
import { Orb } from "../Orb/Orb";
import styles from "./Unlock.module.css";

export type UnlockMarkView =
  | { kind: "icon"; icon: IconName; tone: "gold" | "green" }
  | { kind: "game"; url: string }
  | { kind: "place"; orb: string | null }
  | { kind: "rank"; seal: string };

export function toneOf(mark: UnlockMarkView): "gold" | "green" {
  if (mark.kind === "game") return "green";
  return mark.kind === "icon" ? mark.tone : "gold";
}

export function UnlockMark({ mark, hero = false }: { mark: UnlockMarkView; hero?: boolean }) {
  const size = hero ? 40 : 24;
  if (mark.kind === "place")
    return <Orb color={mark.orb} size={hero ? "hero" : "row"} live={hero} />;
  return (
    <span
      className={`${styles.mark} ${hero ? styles.large : styles.small} ${styles[toneOf(mark)]}`}
      aria-hidden
    >
      <svg className={styles.ring} viewBox="0 0 72 72" focusable="false">
        <circle cx={36} cy={36} r={35} pathLength={100} strokeDasharray="100 100" data-draw />
      </svg>
      {mark.kind === "icon" && <Icon name={mark.icon} size={size} />}
      {mark.kind === "game" && <GameIcon url={mark.url} size={size} />}
      {mark.kind === "rank" && <span className={styles.seal}>{mark.seal}</span>}
    </span>
  );
}
