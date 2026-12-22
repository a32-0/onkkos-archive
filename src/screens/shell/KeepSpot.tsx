"use client";

import { useEffect } from "react";

import { scrollFrom, scrollValue, SCROLL_COOKIE } from "./spot";

const SETTLED_MS = 250;
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

let opened = false;

function here(): string {
  return window.location.pathname + window.location.search;
}

function kept(): string | null {
  const start = `${SCROLL_COOKIE}=`;
  const found = document.cookie.split("; ").find((one) => one.startsWith(start));
  return found ? found.slice(start.length) : null;
}

function keep(): void {
  const value = scrollValue(here(), window.scrollY);
  document.cookie = `${SCROLL_COOKIE}=${value}; Max-Age=${ONE_YEAR_SECONDS}; Path=/; SameSite=Lax`;
}

export function KeepSpot() {
  useEffect(() => {
    const at = opened ? null : scrollFrom(kept(), here());
    opened = true;
    const back = window.requestAnimationFrame(() => {
      if (at !== null) window.scrollTo({ top: at, behavior: "instant" });
      keep();
    });
    let settling = 0;
    const scrolled = () => {
      window.clearTimeout(settling);
      settling = window.setTimeout(keep, SETTLED_MS);
    };
    window.addEventListener("scroll", scrolled, { passive: true });
    window.addEventListener("pagehide", keep);
    return () => {
      window.cancelAnimationFrame(back);
      window.clearTimeout(settling);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("pagehide", keep);
    };
  }, []);
  return null;
}
