import type { ReactNode } from "react";

import type { IconName } from "../Icon/glyphs";
import { Icon } from "../Icon/Icon";
import type { LinkComponent } from "../link";
import styles from "./RouteLine.module.css";

export function RouteLine({
  icon,
  title,
  line,
  price,
  odds,
  rotation,
  href,
  link,
}: {
  icon: IconName;
  title: string;
  line?: string;
  price?: string;
  odds?: string;
  rotation?: string;
  href?: string;
  link?: LinkComponent;
}) {
  const body = (
    <>
      <span className={styles.tile}>
        <Icon name={icon} />
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {price && <span className={styles.reading}>{price}</span>}
        {line && <span className={styles.line}>{line}</span>}
      </span>
      {(odds || rotation) && (
        <span className={styles.odds}>
          {odds && <span className={styles.reading}>{odds}</span>}
          {rotation && <span className={styles.rotation}>{rotation}</span>}
        </span>
      )}
    </>
  );
  if (!href) return <div className={styles.row}>{body}</div>;
  const Link = link ?? "a";
  return (
    <Link href={href} className={styles.link}>
      {body}
    </Link>
  );
}

export function RouteList({ children }: { children: ReactNode }) {
  return <div className={styles.list}>{children}</div>;
}
