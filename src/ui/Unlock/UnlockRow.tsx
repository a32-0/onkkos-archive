import type { MouseEventHandler } from "react";

import { Icon } from "../Icon/Icon";
import type { LinkComponent } from "../link";
import styles from "./Unlock.module.css";
import { UnlockMark, type UnlockMarkView } from "./UnlockMark";
import { ICONS } from "../Icon/language";

export function UnlockRow({
  mark,
  state,
  name,
  href,
  link,
  onClick,
}: {
  mark: UnlockMarkView;
  state: string;
  name: string;
  href: string;
  link?: LinkComponent;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  const Link = link ?? "a";
  return (
    <Link href={href} className={styles.row} onClick={onClick}>
      <UnlockMark mark={mark} />
      <span className={styles.text}>
        <span className={styles.change}>{state}</span>
        <span className={styles.title}>{name}</span>
      </span>
      <span className={styles.chevron}>
        <Icon name={ICONS.control.back} />
      </span>
    </Link>
  );
}
