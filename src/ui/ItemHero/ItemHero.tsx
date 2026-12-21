import { Badge } from "../Badge/Badge";
import { WikiLink } from "../WikiLink/WikiLink";
import styles from "./ItemHero.module.css";

export type ItemHeroState =
  { kind: "rank" | "mastered"; label: string } | { kind: "absent" | "prime" | "none" };

export function ItemHero({
  kicker,
  name,
  description = null,
  wiki = null,
  art,
  state,
  bare = false,
}: {
  kicker: string;
  name: string;
  description?: string | null;
  wiki?: { href: string; label: string } | null;
  art: string | null;
  state: ItemHeroState;
  bare?: boolean;
}) {
  return (
    <header className={styles.hero}>
      <div className={styles.heading}>
        {kicker && <p className={styles.kicker}>{kicker}</p>}
        <h1 className={styles.name}>{name}</h1>
      </div>
      {!bare && (
        <div className={styles[state.kind]}>
          {art ? (
            <img className={styles.art} src={art} alt="" fetchPriority="high" />
          ) : (
            <span className={styles.art} />
          )}
          {"label" in state && (
            <span className={styles.badge}>
              <Badge kind={state.kind} label={state.label} />
            </span>
          )}
        </div>
      )}
      {description && (
        <p className={styles.description}>
          {description}
          {wiki && (
            <>
              {" "}
              <WikiLink href={wiki.href} label={wiki.label} target="wiki" />
            </>
          )}
        </p>
      )}
    </header>
  );
}
