import { Button } from "../Button/Button";
import styles from "./AppUpdated.module.css";

export function AppUpdated({
  id,
  version,
  title,
  notes,
  more,
  link,
  close,
  onClose,
}: {
  id: string;
  version: string;
  title: string;
  notes: readonly string[];
  more: string | null;
  link: { label: string; href: string };
  close: string;
  onClose: () => void;
}) {
  return (
    <section className={styles.card} aria-labelledby={`${id}-title`}>
      <div className={styles.heading}>
        <p className={styles.version}>{version}</p>
        <h2 id={`${id}-title`} className={styles.title}>
          {title}
        </h2>
      </div>
      <ul id={`${id}-notes`} className={styles.notes} role="list">
        {notes.map((note) => (
          <li key={note} className={styles.note}>
            {note}
          </li>
        ))}
        {more !== null && <li className={styles.note}>{more}</li>}
      </ul>
      <div className={styles.actions}>
        <span className={styles.link}>
          <Button variant="text" href={link.href} external>
            <span>
              {link.label}
              <span aria-hidden> ↗</span>
            </span>
          </Button>
        </span>
        <span className={styles.close}>
          <Button onClick={onClose}>{close}</Button>
        </span>
      </div>
    </section>
  );
}
