import type { ReactNode } from "react";

import type { LinkComponent } from "../link";
import { Wordmark } from "../Wordmark/Wordmark";
import styles from "./Header.module.css";

export function Header(
  props:
    | { variant: "wordmark"; wordmark: string }
    | {
        variant: "chip";
        wordmark: string;
        home: string;
        chip: ReactNode;
        link?: LinkComponent;
      },
) {
  if (props.variant === "wordmark") {
    return (
      <header className={styles.centred}>
        <Wordmark size="header" label={props.wordmark} />
      </header>
    );
  }
  const Link = props.link ?? "a";
  return (
    <header className={styles.header}>
      <Link href={props.home} className={styles.home}>
        <Wordmark size="sheet" label={props.wordmark} />
      </Link>
      {props.chip}
    </header>
  );
}
