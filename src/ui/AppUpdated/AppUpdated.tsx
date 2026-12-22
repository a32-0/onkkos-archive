"use client";

import { Button } from "../Button/Button";
import { UnlockArt, useLight } from "../Unlock/UnlockArt";
import styles from "./AppUpdated.module.css";
import { ICONS } from "../Icon/language";

export type AppNote = { title: string; line: string };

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
  notes: readonly AppNote[];
  more: string | null;
  link: { label: string; href: string };
  close: string;
  onClose: () => void;
}) {
  const root = useLight();
  return (
    <div ref={root} className={styles.card}>
      <UnlockArt mark={{ kind: "icon", icon: ICONS.app.notes, tone: "gold" }} />
      <div className={styles.heading}>
        <p className={styles.version} data-word>
          {version}
        </p>
        <h2 id={`${id}-title`} className={styles.title} data-word>
          {title}
        </h2>
      </div>
      <ul id={`${id}-notes`} className={styles.notes} role="list" data-word>
        {notes.map((note) => (
          <li key={note.title} className={styles.note}>
            <span className={styles.change}>{note.title}</span>
            <span className={styles.line}>{note.line}</span>
          </li>
        ))}
        {more !== null && <li className={styles.line}>{more}</li>}
      </ul>
      <div className={styles.actions}>
        <span className={styles.action}>
          <Button variant="secondary" href={link.href} external>
            <span>
              {link.label}
              <span aria-hidden> ↗</span>
            </span>
          </Button>
        </span>
        <span className={styles.action}>
          <Button data-first onClick={onClose}>
            {close}
          </Button>
        </span>
      </div>
    </div>
  );
}
