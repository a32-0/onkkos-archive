import type { MouseEvent } from "react";

import { plainClick } from "@/ui/link";
import { animate, moves } from "@/ui/motion";

const FADE_MS = 200;

export interface Flight {
  place: string;
  from: DOMRect;
  ghost: HTMLElement;
}

let begun = false;
let flight: Flight | null = null;
let opened = false;

export function begin(): void {
  begun = true;
}

export function onTheWay(): boolean {
  return begun;
}

export function takeOff(event: MouseEvent, place: string, orb: Element): void {
  const page = orb.closest("main");
  if (!page || !plainClick(event) || !moves()) return;
  orb.setAttribute("data-flying", "");
  const ghost = page.cloneNode(true) as HTMLElement;
  orb.removeAttribute("data-flying");
  const { left, top, width } = page.getBoundingClientRect();
  for (const one of ghost.querySelectorAll("[id]")) one.removeAttribute("id");
  ghost.querySelector<HTMLElement>("[data-flying]")?.style.setProperty("visibility", "hidden");
  ghost.inert = true;
  ghost.setAttribute("aria-hidden", "true");
  ghost.style.cssText = `position:fixed;left:${left}px;top:${top}px;width:${width}px;margin:0`;
  flight = { place, from: orb.getBoundingClientRect(), ghost };
}

export function landing(): Flight | null {
  return flight;
}

export function land(): void {
  flight = null;
}

export function fadeGhost(ghost: HTMLElement): void {
  document.body.append(ghost);
  const fade = animate(ghost, [{ opacity: 1 }, { opacity: 0 }], FADE_MS, { fill: "both" });
  if (fade) fade.onfinish = () => ghost.remove();
  else ghost.remove();
}

export function openSystem(): void {
  opened = true;
}

export function systemOpened(): boolean {
  const was = opened;
  opened = false;
  return was;
}
