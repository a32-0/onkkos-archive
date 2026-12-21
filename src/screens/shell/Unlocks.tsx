"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition, type MouseEvent } from "react";

import { UNLOCKS } from "@/content/unlocks";
import { Button } from "@/ui/Button/Button";
import { plainClick } from "@/ui/link";
import { Sheet } from "@/ui/Sheet/Sheet";
import { UnlockHero } from "@/ui/Unlock/UnlockHero";
import { UnlockRow } from "@/ui/Unlock/UnlockRow";

import { Link } from "./Link";
import styles from "./Unlocks.module.css";
import type { UnlocksView } from "./unlocks-view";
import { Wait } from "./Wait";

export function Unlocks({ view, end }: { view: UnlocksView; end: () => Promise<void> }) {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(true);
  const [pending, start] = useTransition();

  const ended = useRef(false);

  const finish = async () => {
    if (ended.current) return;
    ended.current = true;
    await end();
  };
  const follow = (href: string) => {
    setOpen(false);
    start(async () => {
      await finish();
      start(() => router.push(href));
    });
  };
  const followLink = (event: MouseEvent, href: string) => {
    if (!plainClick(event)) return;
    event.preventDefault();
    follow(href);
  };

  const [first] = view.shown;
  const one = view.shown.length === 1 ? first : undefined;

  return (
    <>
      {pending && <Wait />}
      <Sheet
        open={open}
        onClose={() => {
          setOpen(false);
          void finish();
        }}
        labelledBy={`${id}-title`}
        describedBy={one && `${id}-next`}
      >
        {one ? (
          <>
            <UnlockHero id={id} mark={one.mark} state={one.state} name={one.name} next={one.next} />
            <Button data-first onClick={() => follow(one.href)}>
              {one.action}
            </Button>
          </>
        ) : (
          <>
            <div id={`${id}-title`} className={styles.heading}>
              <p className={styles.since}>{UNLOCKS.since}</p>
              <h2 className={styles.title}>{UNLOCKS.title(view.shown.length + view.more)}</h2>
            </div>
            <ul className={styles.list} role="list">
              {view.shown.map((unlock) => (
                <li key={unlock.key}>
                  <UnlockRow
                    mark={unlock.mark}
                    state={unlock.state}
                    name={unlock.name}
                    href={unlock.href}
                    link={Link}
                    onClick={(event) => followLink(event, unlock.href)}
                  />
                </li>
              ))}
            </ul>
            {view.more > 0 && <p className={styles.more}>{UNLOCKS.more(view.more)}</p>}
          </>
        )}
      </Sheet>
    </>
  );
}
