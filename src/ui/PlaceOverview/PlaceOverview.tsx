import type { CSSProperties } from "react";

import { GameIcon } from "../GameIcon/GameIcon";
import type { IconName } from "../Icon/glyphs";
import { Icon } from "../Icon/Icon";
import type { LinkComponent } from "../link";
import { Orb } from "../Orb/Orb";
import styles from "./PlaceOverview.module.css";

export type PlaceOverviewKind = {
  name: string;
  icon: string | null;
  symbol?: IconName;
  count: number;
  href?: string;
};

const RING = 172;
const STROKE = 5;
const RADIUS = (RING - STROKE) / 2;

export function PlaceOverview({
  orb,
  done,
  readable,
  count,
  label,
  progressLabel,
  left,
  nothing,
  link,
}: {
  orb: string | null;
  done: number;
  readable: number;
  count: string;
  label: string;
  progressLabel: string;
  left?: { caption: string; kinds: readonly PlaceOverviewKind[] };
  nothing?: { title: string; line: string };
  link?: LinkComponent;
}) {
  const Link = link ?? "a";
  const share = readable > 0 ? Math.min(100, (done / readable) * 100) : 0;
  const mastered = readable > 0 && done >= readable;
  if (nothing) {
    return (
      <div className={styles.overview}>
        <div
          className={styles.ring}
          style={orb ? ({ "--planet-color": orb } as CSSProperties) : undefined}
          data-planet
        >
          <span className={styles.halo} data-halo aria-hidden />
          <span className={styles.orb}>
            <Orb color={orb} size="l" live />
          </span>
        </div>
        <div className={styles.nothing}>
          <p className={styles.nothingTitle}>{nothing.title}</p>
          <p className={styles.nothingLine}>{nothing.line}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={styles.overview}>
      <div
        className={styles.ring}
        style={orb ? ({ "--planet-color": orb } as CSSProperties) : undefined}
        data-planet
        role="progressbar"
        aria-label={progressLabel}
        aria-valuemin={0}
        aria-valuemax={readable}
        aria-valuenow={done}
      >
        <span className={styles.halo} data-halo aria-hidden />
        <svg className={styles.arcs} viewBox={`0 0 ${RING} ${RING}`} aria-hidden focusable="false">
          <circle className={styles.track} cx={RING / 2} cy={RING / 2} r={RADIUS} />
          {share > 0 && (
            <circle
              className={mastered ? styles.full : styles.arc}
              cx={RING / 2}
              cy={RING / 2}
              r={RADIUS}
              pathLength={100}
              data-draw
              strokeDasharray={`${share} 100`}
            />
          )}
        </svg>
        <span className={styles.orb}>
          <Orb color={orb} size="l" live />
        </span>
      </div>
      <p className={styles.count}>
        <span className={styles.figure} data-count>
          {count}
        </span>
        <span className={styles.label}>{label}</span>
      </p>
      {left && left.kinds.length > 0 && (
        <div className={styles.left}>
          <p className={styles.caption}>{left.caption}</p>
          <ul className={styles.chips}>
            {left.kinds.map((kind) => {
              const content = (
                <>
                  {kind.icon ? (
                    <GameIcon url={kind.icon} />
                  ) : (
                    kind.symbol && <Icon name={kind.symbol} size={20} />
                  )}
                  <span className={styles.number} aria-label={`${kind.name} ${kind.count}`}>
                    {kind.count}
                  </span>
                </>
              );
              return kind.href === undefined ? (
                <li key={kind.name} className={styles.chip} title={kind.name}>
                  {content}
                </li>
              ) : (
                <li key={kind.name} className={styles.item}>
                  <Link
                    href={kind.href}
                    className={`${styles.chip} ${styles.link}`}
                    title={kind.name}
                  >
                    {content}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
