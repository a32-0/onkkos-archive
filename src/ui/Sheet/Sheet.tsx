"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";

import { animate, EASE, settled } from "../motion";
import styles from "./Sheet.module.css";

const OPEN_MS = 460;
const CLOSE_MS = 280;
const RETURN_MS = 320;
const DRAG_FROM = 6;
const PULL_UP = 6;
const FLING = 0.5;
const FAR = 0.35;

interface Drag {
  id: number;
  from: number;
  last: number;
  time: number;
  speed: number;
  moving: boolean;
}

export function Sheet({
  open,
  onClose,
  labelledBy,
  describedBy,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  describedBy?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const at = useRef(0);
  const leaving = useRef(false);
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false);

  const place = (y: number) => {
    const sheet = panel.current;
    const shade = scrim.current;
    if (!sheet || !shade) return;
    at.current = y;
    sheet.style.transform = y === 0 ? "" : `translateY(${y}px)`;
    shade.style.opacity = y <= 0 ? "" : String(Math.max(0, 1 - y / sheet.offsetHeight));
  };

  const still = () => {
    for (const part of [panel.current, scrim.current]) {
      for (const one of part?.getAnimations() ?? []) one.cancel();
    }
  };

  const glide = (to: number, duration: number, easing: string): Promise<boolean> => {
    const sheet = panel.current;
    const shade = scrim.current;
    if (!sheet || !shade) return Promise.resolve(false);
    const from = at.current;
    const before = getComputedStyle(shade).opacity;
    still();
    place(to);
    animate(shade, [{ opacity: before }, { opacity: getComputedStyle(shade).opacity }], duration, {
      easing: "ease-out",
    });
    return settled(
      animate(
        sheet,
        [{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }],
        duration,
        { easing },
      ),
    );
  };

  const measure = () => {
    const held = body.current;
    held?.toggleAttribute("data-scrolls", held.scrollHeight > held.clientHeight);
  };

  const enter = () => {
    const box = dialog.current;
    const sheet = panel.current;
    if (!box || !sheet) return;
    leaving.current = false;
    if (!box.open) {
      box.showModal();
      (sheet.querySelector<HTMLElement>("[data-first]") ?? sheet).focus({ preventScroll: true });
    }
    measure();
    place(sheet.offsetHeight);
    void glide(0, OPEN_MS, EASE.rise);
  };

  const leave = async () => {
    const box = dialog.current;
    const sheet = panel.current;
    if (!box?.open || !sheet || leaving.current) return;
    leaving.current = true;
    const done = await glide(sheet.offsetHeight, CLOSE_MS, EASE.fall);
    if (done && leaving.current) box.close();
  };

  const follow = useEffectEvent((wanted: boolean) => {
    if (wanted) enter();
    else void leave();
  });

  useEffect(() => follow(open), [open]);

  const closed = () => {
    leaving.current = false;
    place(0);
    onClose();
  };

  const cancelled = (event: SyntheticEvent) => {
    event.preventDefault();
    void leave();
  };

  const press = (event: PointerEvent) => {
    dragged.current = false;
    measure();
    const held = body.current;
    const scrolls = held?.hasAttribute("data-scrolls") && held.contains(event.target as Node);
    if (event.button !== 0 || scrolls || leaving.current) return;
    drag.current = {
      id: event.pointerId,
      from: event.clientY,
      last: event.clientY,
      time: event.timeStamp,
      speed: 0,
      moving: false,
    };
  };

  const move = (event: PointerEvent) => {
    const now = drag.current;
    if (!now || now.id !== event.pointerId) return;
    const y = event.clientY - now.from;
    if (!now.moving && Math.abs(y) > DRAG_FROM) {
      now.moving = true;
      panel.current?.setPointerCapture(event.pointerId);
      still();
    }
    if (!now.moving) return;
    now.speed = (event.clientY - now.last) / Math.max(1, event.timeStamp - now.time);
    now.last = event.clientY;
    now.time = event.timeStamp;
    place(y > 0 ? y : y / PULL_UP);
  };

  const release = () => {
    const now = drag.current;
    drag.current = null;
    if (!now?.moving) return;
    dragged.current = true;
    const height = panel.current?.offsetHeight ?? 0;
    if (now.speed > FLING || at.current > height * FAR) void leave();
    else void glide(0, RETURN_MS, EASE.rise);
  };

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClose={closed}
      onCancel={cancelled}
    >
      <div ref={scrim} className={styles.scrim} onClick={() => void leave()} />
      <div
        ref={panel}
        className={styles.panel}
        tabIndex={-1}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={(event) => {
          if (!dragged.current) return;
          dragged.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <div className={styles.grip} aria-hidden />
        <div ref={body} className={styles.body}>
          {children}
        </div>
      </div>
    </dialog>
  );
}
