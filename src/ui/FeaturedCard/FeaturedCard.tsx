import { Icon } from "../Icon/Icon";
import { fit } from "../fit";
import type { LinkComponent } from "../link";
import styles from "./FeaturedCard.module.css";
import { ICONS } from "../Icon/language";

export function FeaturedCard({
  eyebrow,
  name,
  meta,
  art,
  href,
  link,
}: {
  eyebrow: string;
  name: string;
  meta: string;
  art: string | null;
  href: string;
  link?: LinkComponent;
}) {
  const Link = link ?? "a";
  return (
    <Link href={href} className={styles.card}>
      {art ? <img className={styles.art} src={art} alt="" /> : <span className={styles.blank} />}
      <span className={styles.text}>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <span className={styles.name} style={fit(name)}>
          {name}
        </span>
        {meta && <span className={styles.meta}>{meta}</span>}
      </span>
      <span className={styles.chevron}>
        <Icon name={ICONS.control.back} />
      </span>
    </Link>
  );
}
