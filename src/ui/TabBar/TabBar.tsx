"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";

import type { IconName } from "../Icon/glyphs";
import { plainClick, type LinkComponent } from "../link";
import { animate } from "../motion";
import { Tab, type TabPlacement } from "../Tab/Tab";
import styles from "./TabBar.module.css";

export type TabBarItem = { href: string; icon: IconName; label: string; active: boolean };

const SLIDE_MS = 260;

let last: number | null = null;
let slide: { away: number; animation: Animation } | null = null;

export function TabBar({
  label,
  items,
  placement,
  link,
}: {
  label: string;
  items: readonly TabBarItem[];
  placement: TabPlacement;
  link?: LinkComponent;
}) {
  const bar = useRef<HTMLElement>(null);
  const active = items.findIndex((item) => item.active);
  const [press, setPress] = useState<{ from: number; to: number } | null>(null);
  const chosen = press?.from === active ? press.to : active;

  useLayoutEffect(() => {
    const before = slide;
    const same = last === chosen;
    const from = last === null ? undefined : bar.current?.children[last];
    const to = bar.current?.children[chosen];
    const rule = to?.querySelector("[data-rule]");
    last = chosen < 0 ? null : chosen;
    slide = null;
    if (!rule || !(from instanceof HTMLElement) || !(to instanceof HTMLElement)) return;
    const progress = before?.animation.effect?.getComputedTiming().progress ?? 1;
    const left = before ? before.away * (1 - progress) : 0;
    if (same && left === 0) return;
    const away = same && before ? before.away : from.offsetLeft + left - to.offsetLeft;
    const animation = animate(
      rule,
      [{ transform: `translateX(${away}px)` }, { transform: "none" }],
      SLIDE_MS,
    );
    if (!animation) return;
    if (same && before) animation.currentTime = before.animation.currentTime;
    slide = { away, animation };
  }, [chosen]);

  const choose = (event: MouseEvent<HTMLElement>) => {
    if (!plainClick(event) || !(event.target instanceof Node)) return;
    const pressed = event.target;
    const to = [...event.currentTarget.children].findIndex((tab) => tab.contains(pressed));
    if (to >= 0) setPress({ from: active, to });
  };

  return (
    <nav ref={bar} className={styles[placement]} aria-label={label} onClick={choose}>
      {items.map((item, index) => (
        <Tab
          key={item.href}
          {...item}
          chosen={index === chosen}
          placement={placement}
          link={link}
        />
      ))}
    </nav>
  );
}
