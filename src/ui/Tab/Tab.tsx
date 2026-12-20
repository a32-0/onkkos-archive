import type { IconName } from "../Icon/glyphs";
import { Icon } from "../Icon/Icon";
import type { LinkComponent } from "../link";
import styles from "./Tab.module.css";

export type TabPlacement = "bottom" | "floating";

export function Tab({
  href,
  icon,
  label,
  active,
  chosen = active,
  placement,
  link,
}: {
  href: string;
  icon: IconName;
  label: string;
  active: boolean;
  chosen?: boolean;
  placement: TabPlacement;
  link?: LinkComponent;
}) {
  const Link = link ?? "a";
  return (
    <Link
      href={href}
      className={`${styles[placement]} ${chosen ? styles.active : styles.inactive}`}
      aria-current={active ? "page" : undefined}
    >
      {chosen && <span className={styles.rule} data-rule aria-hidden />}
      <Icon name={icon} />
      <span>{label}</span>
    </Link>
  );
}
