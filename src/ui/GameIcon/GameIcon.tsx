import styles from "./GameIcon.module.css";

export type GameIconSize = 18 | 24 | 40;

export function GameIcon({ url, size = 18 }: { url: string | null; size?: GameIconSize }) {
  if (!url) return null;
  return (
    <span
      className={`${styles.icon} ${styles[`s${size}`]}`}
      style={{ maskImage: `url("${url}")`, WebkitMaskImage: `url("${url}")` }}
      aria-hidden
    />
  );
}
