"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { TOUR } from "@/content/tour";
import { Button } from "@/ui/Button/Button";
import { animate } from "@/ui/motion";

import styles from "./Tour.module.css";

export interface TourStep {
  key: string;
  anchor: string;
  title: string;
  body: string;
}

interface Spot {
  top: number;
  left: number;
  width: number;
  height: number;
  radius: string;
  below: boolean;
}

const GAP = 12;
const EDGE = 16;
const CARD = 358;
const CORNER = 24;
const SLIDE_MS = 320;

interface Lit {
  spot: DOMRect;
  radius: string;
  card: DOMRect;
  pointer: DOMRect;
  below: boolean;
}

function shown(selector: string): HTMLElement | null {
  const found = [...document.querySelectorAll<HTMLElement>(selector)];
  return found.find((one) => one.getClientRects().length > 0) ?? null;
}

function spotOf(selector: string): Spot | null {
  const target = shown(selector);
  if (!target) return null;
  const { top, left, width, height } = target.getBoundingClientRect();
  return {
    top,
    left,
    width,
    height,
    radius: getComputedStyle(target).borderRadius,
    below: top + height / 2 < window.innerHeight / 2,
  };
}

function litIn(root: HTMLElement | null): Lit | null {
  const find = (part: string) => root?.querySelector<HTMLElement>(`[data-${part}]`);
  const spot = find("spot");
  const card = find("card");
  const pointer = find("pointer");
  if (!spot || !card || !pointer) return null;
  return {
    spot: spot.getBoundingClientRect(),
    radius: getComputedStyle(spot).borderRadius,
    card: card.getBoundingClientRect(),
    pointer: pointer.getBoundingClientRect(),
    below: card.dataset.card === "below",
  };
}

function boxOf({ spot, radius }: Lit): Keyframe {
  return {
    top: `${spot.top}px`,
    left: `${spot.left}px`,
    width: `${spot.width}px`,
    height: `${spot.height}px`,
    borderRadius: radius,
  };
}

function slide(root: HTMLElement, from: Lit): void {
  const to = litIn(root);
  const part = (name: string) => root.querySelector(`[data-${name}]`);
  const spot = part("spot");
  const card = part("card");
  const pointer = part("pointer");
  if (!to || !spot || !card || !pointer) return;
  const across = from.card.left - to.card.left;
  const up =
    from.below || to.below ? from.card.top - to.card.top : from.card.bottom - to.card.bottom;
  const along = from.pointer.left - to.pointer.left - across;
  const still = { transform: "none" };
  animate(spot, [boxOf(from), boxOf(to)], SLIDE_MS);
  animate(card, [{ transform: `translate(${across}px, ${up}px)` }, still], SLIDE_MS);
  animate(pointer, [{ transform: `translateX(${along}px)` }, still], SLIDE_MS);
}

function placed(spot: Spot | null): CSSProperties {
  if (!spot) return {};
  const width = Math.min(CARD, window.innerWidth - EDGE * 2);
  const centre = spot.left + spot.width / 2 - width / 2;
  const left = Math.max(EDGE, Math.min(centre, window.innerWidth - width - EDGE));
  const style: Record<string, string> = {
    "--spot-top": `${spot.top}px`,
    "--spot-left": `${spot.left}px`,
    "--spot-width": `${spot.width}px`,
    "--spot-height": `${spot.height}px`,
    "--spot-radius": spot.radius,
    "--card-left": `${left}px`,
    "--card-width": `${width}px`,
    "--pointer-at": `${Math.max(CORNER, Math.min(spot.left + spot.width / 2 - left, width - CORNER))}px`,
    ...(spot.below
      ? { "--card-top": `${spot.top + spot.height + GAP}px` }
      : { "--card-bottom": `${window.innerHeight - spot.top + GAP}px` }),
  };
  return style as CSSProperties;
}

export function Tour({ steps, end }: { steps: readonly TourStep[]; end: () => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const ids = useId();
  const [at, setAt] = useState(0);
  const [returning, setReturning] = useState(false);
  const [spot, setSpot] = useState<Spot | null>(null);
  const from = useRef<Lit | null>(null);
  const step = steps[at];

  useEffect(() => {
    const open = dialog.current;
    if (open && !open.open) open.showModal();
  }, []);

  useLayoutEffect(() => {
    if (!step) return;
    const place = () => setSpot(spotOf(step.anchor));
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [step]);

  useLayoutEffect(() => {
    const before = from.current;
    from.current = null;
    if (before && dialog.current) slide(dialog.current, before);
  }, [spot]);

  if (!step) return null;
  const last = at === steps.length - 1;
  const close = () => dialog.current?.close();
  const go = (to: number) => {
    from.current = litIn(dialog.current);
    setReturning(to < at);
    setAt(to);
  };

  return (
    <dialog
      ref={dialog}
      className={styles.tour}
      style={placed(spot)}
      aria-labelledby={`${ids}-title`}
      aria-describedby={`${ids}-body`}
      onClose={() => void end()}
    >
      {spot && <span className={styles.spot} data-spot aria-hidden />}
      <section
        className={spot?.below ? styles.below : styles.above}
        data-card={spot?.below ? "below" : "above"}
      >
        {spot && <span className={styles.pointer} data-pointer aria-hidden />}
        <div className={styles.words}>
          <div className={styles.top}>
            <p className={styles.step}>{TOUR.step(at + 1, steps.length)}</p>
            {!last && (
              <button type="button" className={styles.skip} onClick={close}>
                {TOUR.skip}
              </button>
            )}
          </div>
          <h2 id={`${ids}-title`} className={styles.title}>
            {step.title}
          </h2>
          <p id={`${ids}-body`} className={styles.body}>
            {step.body}
          </p>
        </div>
        <div className={styles.actions}>
          <span className={styles.half}>
            {at > 0 && (
              <Button
                key={step.key}
                variant="secondary"
                autoFocus={returning}
                onClick={() => go(at - 1)}
              >
                {TOUR.back}
              </Button>
            )}
          </span>
          <span className={styles.half}>
            <Button
              key={step.key}
              autoFocus={!returning || at === 0}
              onClick={last ? close : () => go(at + 1)}
            >
              {last ? TOUR.done : TOUR.next}
            </Button>
          </span>
        </div>
      </section>
    </dialog>
  );
}
