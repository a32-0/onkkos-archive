"use client";

import { useEffect, useId, useRef } from "react";

import { APP_NEWS, APP_UPDATED } from "@/content/app-news";
import { releaseNotes } from "@/routes";
import { AppUpdated } from "@/ui/AppUpdated/AppUpdated";

import styles from "./News.module.css";

export function News({ end }: { end: () => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const open = dialog.current;
    if (!open || open.open) return;
    open.showModal();
    open.querySelector("button")?.focus();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.news}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-notes`}
      onClose={() => void end()}
    >
      <AppUpdated
        id={id}
        version={APP_UPDATED.version(APP_NEWS.version)}
        title={APP_UPDATED.title}
        notes={APP_NEWS.notes}
        more={APP_NEWS.hasMore ? APP_UPDATED.more : null}
        link={{ label: APP_UPDATED.releaseNotes, href: releaseNotes(APP_NEWS.version) }}
        close={APP_UPDATED.close}
        onClose={() => dialog.current?.close()}
      />
    </dialog>
  );
}
