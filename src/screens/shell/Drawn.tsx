"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

import { draw } from "@/ui/motion";

import { onTheWay } from "./journey";
import styles from "./Shell.module.css";

const DRAW_MS = 800;
const DRAW_AFTER_MS = 80;

export function Drawn({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (onTheWay() && root.current) return draw(root.current, DRAW_MS, DRAW_AFTER_MS);
  }, []);
  return (
    <div ref={root} className={styles.drawn}>
      {children}
    </div>
  );
}
