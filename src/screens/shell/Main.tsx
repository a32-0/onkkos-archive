"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

import { animate } from "@/ui/motion";

import { begin, land, landing, onTheWay } from "./journey";
import styles from "./Shell.module.css";

const ENTER_MS = 220;

export function Main({ children }: { children: ReactNode }) {
  const page = useRef<HTMLElement>(null);
  const entered = useRef(false);

  useLayoutEffect(() => {
    if (entered.current || !page.current) return;
    entered.current = true;
    if (onTheWay() && !landing()) {
      animate(
        page.current,
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        ENTER_MS,
      );
    }
    land();
  }, []);

  useEffect(begin, []);

  return (
    <main ref={page} className={styles.main}>
      {children}
    </main>
  );
}
